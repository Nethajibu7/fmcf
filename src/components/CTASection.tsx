import React from 'react';

export const CTASection: React.FC = () => {
  return (
    <section className="justify-center items-center relative flex min-h-[568px] w-full flex-col bg-[#1C1C1C] px-32 py-44 max-md:max-w-full max-md:px-5 max-md:py-[100px]">
      <img
        src="https://cdn.builder.io/api/v1/image/assets/36fd6ef6cc7749dc8360de9b5c094ac3/2028b4762eaf8796df0df864b7396b177aa3371a?placeholderIfAbsent=true"
        className="aspect-[2.54] object-contain w-[1440px] absolute z-0 h-[568px] right-0 bottom-0 left-0 max-md:max-w-full"
        alt="Background decoration"
      />
      
      <div className="self-center z-0 flex flex-col items-center max-md:max-w-full">
        <div className="flex flex-col items-center text-[#F7F5F6] text-center max-md:max-w-full">
          <p className="text-[#F7F5F6] text-2xl font-normal leading-[3] tracking-[-0.5px] max-md:max-w-full">
            FindMyCofounder is where it happens. 
          </p>
          <h2 className="text-[#F7F5F6] text-[64px] font-semibold leading-none tracking-[-3px] mt-8 max-md:max-w-full max-md:text-[40px]">
            Ready to <span style={{ color: 'rgba(247,245,246,1)' }}>take the leap?</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 text-2xl text-[#1C1C1C] font-medium tracking-[-0.18px] leading-none mt-16 max-md:mt-10">
          <button className="text-[#1C1C1C] self-stretch rounded gap-2.5 bg-[#F7F5F6] my-auto px-8 py-4 max-md:px-5 hover:bg-opacity-90 transition-all">
            Join now
          </button>
        </div>
      </div>
    </section>
  );
};
