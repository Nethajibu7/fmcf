
import React from 'react';

export const DescriptionSection: React.FC = () => {
  return (
    <section className="bg-white flex w-full flex-col items-center justify-center p-4 sm:p-8 md:p-16 lg:p-24 xl:p-32">
      <div className="max-w-4xl mx-auto text-center space-y-8 sm:space-y-12 md:space-y-16 lg:space-y-24">
        <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-normal leading-relaxed sm:leading-[1.3] md:leading-[1.25] lg:leading-[47px] tracking-tight sm:tracking-[-0.25px] md:tracking-[-0.5px] text-[#1C1C1C] px-2">
          <span className="font-semibold text-[rgba(138,172,245,1)]">FindMyCofounder</span> helps you find
          the perfect match. Whether you're looking for a cofounder to build your
          business or someone who's looking to join a business as a co-founder,
          it's simple and stress-free.
        </p>
        <p className="text-[#1C1C1C] text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-medium leading-relaxed sm:leading-[1.3] md:leading-[1.25] lg:leading-[47px] tracking-tight sm:tracking-[-0.25px] md:tracking-[-0.5px] px-2">
          No more cold emails or awkward networking events. Just real
          connections that help you build and grow your business.
        </p>
      </div>
    </section>
  );
};
