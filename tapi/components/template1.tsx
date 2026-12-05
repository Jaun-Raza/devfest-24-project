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

type ProfileTemplate1Props = {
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

const ProfileTemplate1 = ({
  bannerColor = '#4F46E5',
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
}: ProfileTemplate1Props) => {
  const displayProducts = productImages.slice(0, PROFILE_LIMITS.products);
  const activeSocials = Object.entries(socialLinks).filter(([, value]) => value).slice(0, PROFILE_LIMITS.socials);
  const displayWebsites = websiteLinks.slice(0, PROFILE_LIMITS.websites);
  const displayPayments = Object.entries(paymentMethods)
    .filter(([, value]) => value && Object.keys(value).length > 0)
    .slice(0, PROFILE_LIMITS.payments);

  const getTextOpacity = (level: TextLevel): string => {
    const opacity: Record<TextLevel, string> = {
      primary: '1',
      secondary: '0.8',
      tertiary: '0.6'
    };
    return opacity[level];
  };

  const isDarkBg = backgroundColor === 'black' || backgroundColor === '#000000' || backgroundColor === '#000' || !isLightColor(backgroundColor);
  const isLightText = textColor === 'white' || textColor === '#ffffff' || textColor === '#FFFFFF' || isLightColor(textColor);

  const borderColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)') : 'rgba(0, 0, 0, 0.2)';
  const hoverBgColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)') : 'rgba(0, 0, 0, 0.05)';
  const cardBgColor = isDarkBg ? (isLightText ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)') : 'rgba(0, 0, 0, 0.03)';

  return (
    <div
      className="max-w-md mx-auto rounded-2xl shadow-lg overflow-hidden"
      style={{ backgroundColor }}
    >
      <div
        className="h-35 relative bg-cover bg-center"
        style={bannerImage ? { backgroundImage: `url(${bannerImage})` } : { backgroundColor: bannerColor }}
      >
        <div
          className="absolute top-23 left-4 w-25 h-25 rounded-full flex items-center justify-center shadow-lg"
          style={{ backgroundColor: borderColor }}
        >
          {logo ? (
            <img src={logo} alt="Logo" className="w-24 h-24 rounded-full object-cover" />
          ) : (
            <Building2 size={24} style={{ color: textColor, opacity: getTextOpacity('secondary') }} />
          )}
        </div>

        <div className="absolute top-4 right-4 flex gap-2">
          <button className="p-2 rounded-full shadow-lg" style={{ backgroundColor }}>
            <Save size={16} style={{ color: textColor }} />
          </button>
          {location && (
            <button className="p-2 rounded-full shadow-lg" style={{ backgroundColor }}>
              <MapPin size={16} style={{ color: textColor }} />
            </button>
          )}
          {email && (
            <button className="p-2 rounded-full shadow-lg" style={{ backgroundColor }}>
              <Mail size={16} style={{ color: textColor }} />
            </button>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="text-center">
          <h1
            className="text-2xl font-bold"
            style={{ color: textColor, opacity: getTextOpacity('primary') }}
          >
            {businessName}
          </h1>
          <p
            className="text-lg font-medium"
            style={{ color: textColor, opacity: getTextOpacity('secondary') }}
          >
            {username}
          </p>
          {address && (
            <p
              className="text-sm mt-2"
              style={{ color: textColor, opacity: getTextOpacity('tertiary') }}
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
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: textColor, opacity: getTextOpacity('primary') }}
            >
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
                    className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border"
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
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: textColor, opacity: getTextOpacity('primary') }}
            >
              Follow Us
            </h3>
            <div className="flex justify-center gap-4">
              {activeSocials.map(([platform, link]) => (
                <a
                  key={platform}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={platform}
                  className="p-3 rounded-full shadow-md transition-transform border-2 hover:scale-105"
                  style={{ backgroundColor, borderColor, color: textColor }}
                >
                  <SocialIcon platform={platform} size={20} />
                </a>
              ))}
            </div>
          </div>
        )}

        {displayWebsites.length > 0 && (
          <div>
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: textColor, opacity: getTextOpacity('primary') }}
            >
              Links
            </h3>
            <div className="space-y-2">
              {displayWebsites.map((website, index) => (
                <a
                  key={index}
                  href={website.url}
                  className="flex items-center justify-between p-3 rounded-lg border-2 transition-colors"
                  style={{ borderColor, backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = hoverBgColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span
                    className="font-medium"
                    style={{ color: textColor, opacity: getTextOpacity('primary') }}
                  >
                    {website.title}
                  </span>
                  <ExternalLink size={16} style={{ color: textColor }} />
                </a>
              ))}
            </div>
          </div>
        )}

        {displayPayments.length > 0 && (
          <div>
            <h3
              className="text-lg font-semibold mb-3"
              style={{ color: textColor, opacity: getTextOpacity('primary') }}
            >
              Payment Options
            </h3>
            <div className="space-y-3">
              {displayPayments.map(([method, details]) => (
                <div
                  key={method}
                  className="p-3 rounded-lg border-2"
                  style={{ borderColor, backgroundColor: cardBgColor }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard size={16} style={{ color: textColor }} />
                    <span
                      className="font-medium capitalize"
                      style={{ color: textColor, opacity: getTextOpacity('primary') }}
                    >
                      {method}
                    </span>
                  </div>
                  <div className="text-sm space-y-1">
                    {Object.entries(details).map(([key, value]) => (
                      <div key={key}>
                        <span
                          className="font-medium"
                          style={{ color: textColor, opacity: getTextOpacity('secondary') }}
                        >
                          {key.charAt(0).toUpperCase() + key.slice(1)}:
                        </span>
                        <span
                          className="ml-1"
                          style={{ color: textColor, opacity: getTextOpacity('tertiary') }}
                        >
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

        <div className="pt-4 border-t" style={{ borderColor }}>
          <div className="flex items-center justify-between">
            <div className="text-center flex-1">
              <p className="text-xs" style={{ color: textColor, opacity: getTextOpacity('tertiary') }}>
                Powered By taruf
              </p>
              <p className="text-xs" style={{ color: textColor, opacity: getTextOpacity('tertiary') }}>
                support@taruf.com
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileTemplate1;