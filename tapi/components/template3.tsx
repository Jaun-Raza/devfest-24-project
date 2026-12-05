import React from 'react';
import {
  MapPin,
  Mail,
  Save,
  ExternalLink,
  CreditCard,
  Building2
} from 'lucide-react';
import SocialIcon from '@/components/socialIcons';
import { PROFILE_LIMITS } from '@/components/planLimits';

type TextLevel = 'primary' | 'secondary' | 'tertiary';

type ProfileTemplate3Props = {
  bannerColor?: string;
  bannerImage?: string;
  backgroundColor?: string;
  textColor?: string;
  logo?: string;
  brandingLogo?: string;
  businessName?: string;
  username?: string;
  location?: string;
  email?: string;
  address?: string;
  productImages?: string[];
  socialLinks?: Record<string, string>;
  websiteLinks?: { url: string; title: string }[];
  paymentMethods?: Record<string, Record<string, string | number>>;
  isPremium?: boolean;
  showBranding?: boolean;
  leadSlot?: React.ReactNode;
};

const isLightColor = (color: string): boolean => {
  if (color === 'white' || color.toLowerCase() === '#ffffff') return true;
  if (color === 'black' || color === '#000000' || color === '#000') return false;
  const hex = color.replace('#', '');
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 155;
};

const ProfileTemplate3 = ({
  bannerColor = '#DC2626',
  bannerImage,
  backgroundColor = '#FFFFFF',
  textColor = '#1F2937',
  logo,
  brandingLogo,
  businessName = 'Business Name',
  username = '@username',
  location = 'City, Country',
  email = 'contact@business.com',
  address = '123 Business Street, City, State 12345',
  productImages = [],
  socialLinks = { instagram: '', facebook: '', twitter: '', snapchat: '', tiktok: '' },
  websiteLinks = [],
  paymentMethods = {},
  showBranding = true,
  leadSlot
}: ProfileTemplate3Props) => {
  const displayProducts = productImages.slice(0, PROFILE_LIMITS.products);
  const activeSocials = Object.entries(socialLinks).filter(([, value]) => value).slice(0, PROFILE_LIMITS.socials);
  const displayWebsites = websiteLinks.slice(0, PROFILE_LIMITS.websites);
  const displayPayments = Object.entries(paymentMethods)
    .filter(([, value]) => value && Object.keys(value).length > 0)
    .slice(0, PROFILE_LIMITS.payments);

  const getTextWeight = (level: TextLevel): string => {
    const weights: Record<TextLevel, string> = {
      primary: 'font-bold',
      secondary: 'font-semibold',
      tertiary: 'font-normal'
    };
    return weights[level];
  };

  const isDarkBg = backgroundColor === 'black' || backgroundColor === '#000000' || backgroundColor === '#000' || !isLightColor(backgroundColor);
  const isLightText = textColor === 'white' || textColor === '#ffffff' || textColor === '#FFFFFF' || isLightColor(textColor);

  const borderColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)') : 'rgba(0, 0, 0, 0.2)';
  const hoverBgColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)') : 'rgba(0, 0, 0, 0.05)';
  const cardBgColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)') : 'rgba(0, 0, 0, 0.03)';

  return (
    <div className="max-w-md mx-auto rounded-3xl shadow-2xl overflow-hidden" style={{ backgroundColor }}>
      <div
        className="h-40 relative overflow-hidden bg-cover bg-center"
        style={
          bannerImage
            ? { backgroundImage: `url(${bannerImage})` }
            : { background: `linear-gradient(135deg, ${bannerColor} 0%, ${bannerColor}CC 100%)` }
        }
      >
        {!bannerImage && (
          <>
            <div
              className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-20"
              style={{ backgroundColor: 'white' }}
            />
            <div
              className="absolute -bottom-8 -left-8 w-24 h-24 rotate-45 opacity-10"
              style={{ backgroundColor: 'white' }}
            />
          </>
        )}

        <div className="absolute bottom-4 left-6">
          <div
            className="w-24 h-24 rounded-2xl flex items-center justify-center shadow-xl transform rotate-3"
            style={{ backgroundColor: borderColor }}
          >
            {logo ? (
              <img src={logo} alt="Logo" className="w-23 h-23 rounded-xl object-cover" />
            ) : (
              <Building2 size={32} style={{ color: textColor }} />
            )}
          </div>
        </div>

        <div className="absolute top-2 right-6 flex flex-col gap-2">
          <button className="p-2 backdrop-blur-sm rounded-lg" style={{ backgroundColor }}>
            <Save size={18} style={{ color: textColor }} />
          </button>
          {location && (
            <button className="p-2 backdrop-blur-sm rounded-lg" style={{ backgroundColor }}>
              <MapPin size={18} style={{ color: textColor }} />
            </button>
          )}
          {email && (
            <button className="p-2 backdrop-blur-sm rounded-lg" style={{ backgroundColor }}>
              <Mail size={18} style={{ color: textColor }} />
            </button>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="pt-8">
          <h1 className={`text-3xl ${getTextWeight('primary')} mb-1`} style={{ color: textColor }}>
            {businessName}
          </h1>
          <p className={`text-xl ${getTextWeight('secondary')} mb-3`} style={{ color: textColor }}>
            {username}
          </p>
          {address && (
            <p
              className={`text-sm ${getTextWeight('tertiary')} leading-relaxed`}
              style={{ color: textColor, opacity: 0.7 }}
            >
              {address}
            </p>
          )}
        </div>

        {showBranding && brandingLogo && (
          <div className="flex justify-center items-center gap-2" style={{ color: textColor }}>
            Powered By
            <div className="w-16 h-16">
              <img src={brandingLogo} alt="Brand Logo" className="w-full h-full object-contain" />
            </div>
          </div>
        )}

        {displayProducts.length > 0 && (
          <div>
            <h3 className={`text-xl ${getTextWeight('primary')} mb-4`} style={{ color: textColor }}>
              Products
            </h3>
            <div className="relative">
              <div
                className="flex gap-3 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {displayProducts.map((image, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden shadow-lg transform hover:scale-105 transition-transform"
                    style={{ backgroundColor: cardBgColor, borderColor }}
                  >
                    <img src={image} alt={`Product ${index + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeSocials.length > 0 && (
          <div>
            <h3 className={`text-xl ${getTextWeight('primary')} mb-4`} style={{ color: textColor }}>
              Connect
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {activeSocials.map(([platform, link]) => (
                <a
                  key={platform}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-4 rounded-2xl shadow-lg transition-all hover:scale-110 hover:shadow-xl"
                  style={{ borderColor, backgroundColor: cardBgColor, color: textColor }}
                >
                  <SocialIcon platform={platform} size={20} />
                  <span
                    className={`text-xs ${getTextWeight('secondary')} capitalize`}
                    style={{ color: textColor }}
                  >
                    {platform}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {displayWebsites.length > 0 && (
          <div>
            <h3 className={`text-xl ${getTextWeight('primary')} mb-4`} style={{ color: textColor }}>
              Links
            </h3>
            <div className="space-y-3">
              {displayWebsites.map((website, index) => (
                <a
                  key={index}
                  href={website.url}
                  className="flex items-center justify-between p-4 rounded-2xl border-2 transition-all hover:shadow-lg transform hover:-translate-y-1"
                  style={{
                    borderColor,
                    background: `linear-gradient(90deg, ${textColor}05 0%, ${textColor}10 100%)`
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = hoverBgColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span className={getTextWeight('secondary')} style={{ color: textColor }}>
                    {website.title}
                  </span>
                  <div className="p-2 rounded-full" style={{ backgroundColor: cardBgColor }}>
                    <ExternalLink size={16} color={textColor} />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {displayPayments.length > 0 && (
          <div>
            <h3 className={`text-xl ${getTextWeight('primary')} mb-4`} style={{ color: textColor }}>
              Payment
            </h3>
            <div className="space-y-4">
              {displayPayments.map(([method, details]) => (
                <div
                  key={method}
                  className="p-4 rounded-2xl shadow-md"
                  style={{ borderColor, backgroundColor: cardBgColor }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-3 rounded-xl shadow-md" style={{ backgroundColor: borderColor }}>
                      <CreditCard size={18} color={textColor} />
                    </div>
                    <span className={`capitalize ${getTextWeight('primary')}`} style={{ color: textColor }}>
                      {method}
                    </span>
                  </div>
                  <div className="space-y-1 ml-12">
                    {Object.entries(details).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span
                          className={`text-sm ${getTextWeight('secondary')}`}
                          style={{ color: textColor, opacity: 0.7 }}
                        >
                          {key.charAt(0).toUpperCase() + key.slice(1)}:
                        </span>
                        <span className={`text-sm ${getTextWeight('tertiary')}`} style={{ color: textColor }}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {leadSlot}

        <div className="pt-6 border-t" style={{ borderColor }}>
          <div className="flex items-center justify-center">
            <div className="text-right">
              <p
                className={`text-sm ${getTextWeight('tertiary')}`}
                style={{ color: textColor, opacity: 0.6 }}
              >
                Powered By taruf
              </p>
              <p
                className={`text-xs ${getTextWeight('tertiary')}`}
                style={{ color: textColor, opacity: 0.5 }}
              >
                support@taruf.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTemplate3;