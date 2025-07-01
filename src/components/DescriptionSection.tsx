import React from 'react';

export const DescriptionSection: React.FC = () => {
  return (
    <section className="bg-white flex w-full flex-col items-center justify-center p-32 max-md:max-w-full max-md:px-5 max-md:py-[100px]">
      <p className="text-4xl font-normal leading-[47px] tracking-[-0.5px] bg-clip-text text-[#1C1C1C] w-[782px] max-md:max-w-full">
        <span className="font-semibold text-[#000] text-white px-3 py-1 rounded"> FindMyCofounder </span> helps you find
        the perfect match.Whether you're looking for a cofounder to build your
        business or someone who's looking to join a business as a co-founder,
        it's simple and stress-free.
      </p>
      <p className="text-[#1C1C1C] text-4xl font-medium leading-[47px] tracking-[-0.5px] w-[782px] mt-[97px] max-md:max-w-full max-md:mt-10">
        No more cold emails or awkward networking events. Just real
        connections that help you build and grow your business.
      </p>
    </section>
  );
};
