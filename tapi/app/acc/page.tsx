"use client"
import React, { useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import { getUserData, getOrderedCards, getProfiles, deleteProfile, assignCardToProfile, unassignCardFromProfile } from '@/app/services/product'
import PageNav from '@/components/PageNav'
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard'
import CrmOverview from '@/components/crm/CrmOverview'
import AccountSidebar from '@/components/AccountSidebar'
import OverviewTab from '@/components/OverviewTab'
import OrdersTab from '@/components/OrdersTab'
import ProfilesTab from '@/components/ProfilesTabs'
import SecurityTab from '@/components/SecurityTabs'
import { AccountTab, OrderedCard, PaginationData, Profile, UserData } from '@/components/types'

const emptyPagination: PaginationData = { currentPage: 1, totalPages: 1, totalItems: 0 };

const AccountPage: React.FC = () => {
    const [tab, setTab] = useState<AccountTab>('overview');
    const [userData, setUserData] = useState<UserData | null>(null);
    const [orderedCards, setOrderedCards] = useState<OrderedCard[]>([]);
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [cardsLoading, setCardsLoading] = useState<boolean>(true);
    const [profilesLoading, setProfilesLoading] = useState<boolean>(true);
    const [userLoading, setUserLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [cardsPagination, setCardsPagination] = useState<PaginationData>(emptyPagination);
    const [profilesPagination, setProfilesPagination] = useState<PaginationData>(emptyPagination);

    const token = Cookies.get('token');

    useEffect(() => {
        fetchUserData();
        fetchOrderedCards(1);
        fetchProfiles(1);
    }, []);

    const requireToken = (): boolean => {
        if (token) return true;
        setError('Please log in again');
        setUserLoading(false);
        return false;
    };

    const fetchUserData = async (): Promise<void> => {
        if (!requireToken() || !token) return;
        try {
            const res = await getUserData(token);
            if (res.success) {
                setUserData({
                    username: res.username,
                    email: res.email ?? '',
                    city: res.city ?? '',
                    isVerified: !!res.isVerified,
                    createdAt: res.createdAt ?? ''
                });
            }
        } catch (err) {
            console.error('Error fetching user data:', err);
        } finally {
            setUserLoading(false);
        }
    };

    const fetchOrderedCards = async (page: number): Promise<void> => {
        if (!requireToken() || !token) return;
        setCardsLoading(true);
        try {
            const res = await getOrderedCards(token, page, 5);
            if (res.success) {
                setOrderedCards(res.cardsData);
                setCardsPagination({
                    currentPage: res.currentPage,
                    totalPages: res.totalPages,
                    totalItems: res.totalItems
                });
            }
        } catch (err) {
            console.error('Error fetching cards:', err);
        } finally {
            setCardsLoading(false);
        }
    };

    const fetchProfiles = async (page: number): Promise<void> => {
        if (!requireToken() || !token) return;
        setProfilesLoading(true);
        try {
            const res = await getProfiles({ token, page, limit: 5 });
            if (res.success) {
                setProfiles(res.data.profiles);
                setProfilesPagination({
                    currentPage: res.data.currentPage,
                    totalPages: res.data.totalPages,
                    totalItems: res.data.totalItems
                });
            }
        } catch (err) {
            console.error('Error fetching profiles:', err);
        } finally {
            setProfilesLoading(false);
        }
    };

    const runProfileAction = async (
        action: () => Promise<{ success: boolean; message?: string }>,
        successMessage: string,
        failureMessage: string
    ): Promise<void> => {
        setError('');
        setSuccess('');
        try {
            const res = await action();
            if (res.success) {
                setSuccess(successMessage);
                fetchProfiles(profilesPagination.currentPage);
            } else {
                setError(res.message ?? failureMessage);
            }
        } catch (err) {
            setError(failureMessage);
        }
    };

    const handleDeleteProfile = async (profileId: string): Promise<void> => {
        if (!requireToken() || !token) return;
        await runProfileAction(() => deleteProfile({ token, profileId }), 'Profile deleted successfully', 'Error deleting profile');
    };

    const handleAssignCard = async (profileId: string, cardId: string): Promise<void> => {
        if (!requireToken() || !token) return;
        await runProfileAction(() => assignCardToProfile({ token, profileId, cardId }), 'Card assigned successfully', 'Error assigning card');
    };

    const handleUnassignCard = async (profileId: string): Promise<void> => {
        if (!requireToken() || !token) return;
        await runProfileAction(() => unassignCardFromProfile({ token, profileId }), 'Card unassigned successfully', 'Error unassigning card');
    };

    const handleLogout = (): void => {
        Cookies.remove('token');
        window.location.href = '/auth/login';
    };

    const changeTab = (next: AccountTab): void => {
        setError('');
        setSuccess('');
        setTab(next);
    };

    const activeCards = orderedCards.filter((card) => card.status.toLowerCase() === 'delivered');

    if (userLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your account...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 py-8 px-4">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/5 to-purple-400/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/3 to-blue-400/3 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-7xl mx-auto relative mt-25">
                <PageNav className="mb-8" />

                <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
                    <AccountSidebar user={userData} activeTab={tab} onChange={changeTab} onLogout={handleLogout} />

                    <main className="flex-1 min-w-0 space-y-6">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
                        )}
                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">{success}</div>
                        )}

                        {tab === 'overview' && (
                            <OverviewTab
                                user={userData}
                                ordersCount={cardsPagination.totalItems}
                                profilesCount={profilesPagination.totalItems}
                                onNavigate={changeTab}
                            />
                        )}

                        {tab === 'orders' && (
                            <OrdersTab
                                cards={orderedCards}
                                loading={cardsLoading}
                                pagination={cardsPagination}
                                onPageChange={fetchOrderedCards}
                            />
                        )}

                        {tab === 'profiles' && (
                            <ProfilesTab
                                profiles={profiles}
                                loading={profilesLoading}
                                pagination={profilesPagination}
                                activeCards={activeCards}
                                onPageChange={fetchProfiles}
                                onDelete={handleDeleteProfile}
                                onAssign={handleAssignCard}
                                onUnassign={handleUnassignCard}
                            />
                        )}

                        {tab === 'analytics' && <AnalyticsDashboard />}

                        {tab === 'crm' && <CrmOverview />}

                        {tab === 'security' && <SecurityTab email={userData?.email ?? ''} onLogout={handleLogout} />}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default AccountPage;