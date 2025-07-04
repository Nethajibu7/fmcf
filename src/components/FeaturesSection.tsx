
import React from 'react';

interface FeatureCardProps {
  icon?: string;
  icons?: string[];
  title: string;
  description: string;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, icons, title, description, className = "" }) => {
  return (
    <article
  className={`self-stretch flex min-w-60 min-h-[0px] flex-col items-stretch tracking-[-0.5px] justify-center my-auto p-8 rounded-lg max-md:px-5 ${className}`}
  style={{
    background: 'linear-gradient(180deg, rgba(247, 245, 246, 0.00) 0%, #F7F5F6 100%)',
  }}
>
      <div className="w-full flex-1">
        {icons ? (
          <div className="flex gap-2">
            {icons.map((iconSrc, index) => (
              <img
                key={index}
                src={iconSrc}
                className="aspect-[0.79] object-contain fill-[linear-gradient(90deg,#8AACF5_75.46%,#497AF9_91.65%)] shrink-0"
                style={{ width: index === 0 ? '63px' : '50px' }}
                alt={`${title} icon ${index + 1}`}
              />
            ))}
          </div>
        ) : (
          <img
            src={icon}
            className="aspect-[0.8] object-contain w-16 fill-[linear-gradient(90deg,#8AACF5_75.46%,#497AF9_91.65%)]"
            alt={`${title} icon`}
          />
        )}
        <div className="min-h-[153px] w-full mt-8">
          <h3 className="text-[#1C1C1C] text-[32px] font-semibold leading-none">
            {title}
          </h3>
          <p className="text-[#787878] text-lg font-normal leading-7 mt-2">
            {description}
          </p>
        </div>
      </div>
    </article>
  );
};

export const FeaturesSection: React.FC = () => {
  return (
    <section className="bg-white w-[782px] max-w-full mt-[97px] max-md:mt-10 mx-auto">
      <div className="flex items-center gap-6 flex-wrap max-md:max-w-full">
        <FeatureCard
          icon="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/0dcf4599784e550962b67651de7ec8a05588bb8b?placeholderIfAbsent=true"
          title="For Founders"
          description="Need a co-builder who shares your vision? We're here to help."
          className="w-[379px]"
        />
        <FeatureCard
          icons={["https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/00de3bb0a5b9a07fad1a421af9f7b52e4065abf7?placeholderIfAbsent=true", "https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/ff62dec260d0fb347689d4f1308faa5c0d89dbbf?placeholderIfAbsent=true"]}
          title="For Co-Founders"
          description="Looking to join a startup and make your mark? Find your next big opportunity."
          className="w-[378px]"
        />
      </div>
      <FeatureCard
        icons={["https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/e881baed9fff5083866fbe967eddbb46dbf8b450?placeholderIfAbsent=true", "https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/c3432bbf25c5bfac89ee645269b8a96cf68340c9?placeholderIfAbsent=true"]}
        title="For Investors"
        description="Seeking the next high-potential startup to back? We connect you with businesses that match your investment goals."
        className="min-h-[351px] w-full mt-6"
      />
    </section>
  );
};
