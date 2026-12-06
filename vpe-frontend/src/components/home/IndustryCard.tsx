import { FC, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';
import { IndustrialImage } from '@/components/common/IndustrialImage';
import { Badge } from '@/components/common/Badge';
import { useLanguage } from '@/context/LanguageContext';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';

export interface IndustryCardData {
  id: string;
  name: string;
  nameKey?: string;
  description?: string;
  descKey?: string;
  icon?: ReactNode;
  href?: string;
  imageUrl?: string;
  imageAlt?: string;
  servicesProvided?: string;
  servicesKey?: string;
  verifiedExperience?: string;
  vendorStatus?: 'Registered' | 'Pending' | 'Not Registered';
}

export interface IndustryCardProps {
  industry: IndustryCardData;
}

export const IndustryCard: FC<IndustryCardProps> = ({ industry }) => {
  const { t } = useLanguage();

  const getBadgeVariant = (status?: string) => {
    switch (status) {
      case 'Registered':
        return 'success';
      case 'Pending':
        return 'amber';
      case 'Not Registered':
      default:
        return 'default';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'Registered':
        return t('industry.vendor_registered', 'Registered');
      case 'Pending':
        return t('industry.vendor_pending', 'Pending');
      case 'Not Registered':
      default:
        return t('industry.vendor_unregistered', 'Not Registered');
    }
  };

  // Automated translation key lookup fallback based on industry.id
  const getIndustryName = () => {
    if (industry.nameKey) return t(industry.nameKey, industry.name);
    const idMap: Record<string, string> = {
      'rice-mills': 'industry.rice_mills',
      'textile': 'industry.textile',
      'cashew': 'industry.cashew',
      'paper-mills': 'industry.paper_mills',
      'steel-plants': 'industry.steel_plants',
      'oil-energy': 'industry.oil_energy',
      'dairy': 'industry.dairy',
      'manufacturing': 'industry.other',
      'other': 'industry.other',
    };
    const key = idMap[industry.id];
    return key ? t(key, industry.name) : industry.name;
  };

  const getIndustryDesc = () => {
    if (industry.descKey) return t(industry.descKey, industry.description);
    const idMap: Record<string, string> = {
      'rice-mills': 'industry.rice_mills_desc',
      'textile': 'industry.textile_desc',
      'cashew': 'industry.cashew_desc',
      'paper-mills': 'industry.paper_mills_desc',
      'steel-plants': 'industry.steel_plants_desc',
      'oil-energy': 'industry.oil_energy_desc',
      'dairy': 'industry.dairy_desc',
      'manufacturing': 'industry.other_desc',
      'other': 'industry.other_desc',
    };
    const key = idMap[industry.id];
    return key ? t(key, industry.description) : industry.description;
  };

  const getServicesProvided = () => {
    if (industry.servicesKey) return t(industry.servicesKey, industry.servicesProvided);
    const idMap: Record<string, string> = {
      'rice-mills': 'industry.rice_mills_services',
      'textile': 'industry.textile_services',
      'cashew': 'industry.cashew_services',
      'paper-mills': 'industry.paper_mills_services',
      'steel-plants': 'industry.steel_plants_services',
      'oil-energy': 'industry.oil_energy_services',
      'dairy': 'industry.dairy_services',
      'manufacturing': 'industry.other_services',
      'other': 'industry.other_services',
    };
    const key = idMap[industry.id];
    return key ? t(key, industry.servicesProvided) : industry.servicesProvided;
  };

  const displayName = getIndustryName();
  const displayDesc = getIndustryDesc();
  const displayServices = getServicesProvided();

  return (
    <div className="group flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-slate-300 transition-all duration-300">
      {/* Industry Image */}
      {industry.imageUrl && (
        <div className="relative overflow-hidden aspect-[16/10] bg-slate-100">
          <IndustrialImage
            src={industry.imageUrl}
            alt={industry.imageAlt || displayName}
            aspectRatio="auto"
            className="h-44 w-full object-cover"
          />
          {industry.vendorStatus && (
            <div className="absolute top-2.5 right-2.5">
              <Badge
                variant={getBadgeVariant(industry.vendorStatus)}
                icon={
                  industry.vendorStatus === 'Registered' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )
                }
              >
                {getStatusText(industry.vendorStatus)}
              </Badge>
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {industry.icon && (
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                {industry.icon}
              </div>
            )}
            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-800 transition-colors">
              {displayName}
            </h3>
          </div>

          {displayDesc && (
            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {displayDesc}
            </p>
          )}

          {displayServices && (
            <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg text-xs space-y-1">
              <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">
                {t('industry.services_provided', 'Services Provided:')}
              </span>
              <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-2">
                {displayServices}
              </p>
            </div>
          )}

          {industry.verifiedExperience && (
            <p className="text-[11px] text-slate-500 italic">
              {t('industry.experience', 'Experience:')} {industry.verifiedExperience}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[11px] text-slate-400 font-mono">
            {t('industry.sector_tag', 'VPE Industrial Sector')}
          </span>
          <Link
            to={industry.href || ROUTES.PUBLIC.INDUSTRIES}
            className="text-xs font-semibold text-amber-700 hover:text-amber-900 inline-flex items-center gap-1 transition-colors"
          >
            <span>{t('industry.view_details', 'View Details')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
