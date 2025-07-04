import React, { useState } from 'react';

interface FooterLinkGroupProps {
  title: string;
  links: string[];
  width: string;
}

const FooterLinkGroup: React.FC<FooterLinkGroupProps> = ({ title, links, width }) => {
  return (
    <div className={`self-stretch whitespace-nowrap ${width} my-auto`}>
      <h4 className="text-[#1C1C1C] font-medium tracking-[-0.18px]">
        {title}
      </h4>
      <nav className={`${width} font-normal tracking-[-0.09px] mt-8`}>
        {links.map((link, index) => (
          <div key={index} className={`text-[#1C1C1C] ${index > 0 ? 'mt-6' : ''}`}>
            <a href={`#${link.toLowerCase()}`} className="hover:opacity-70 transition-opacity">
              {link}
            </a>
          </div>
        ))}
      </nav>
    </div>
  );
};

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      // Handle newsletter subscription
      console.log('Subscribing email:', email);
      setEmail('');
      // You would typically send this to your backend
    }
  };

  return (
    <footer className="bg-white flex w-full flex-col items-stretch leading-6 justify-center p-32 max-md:max-w-full max-md:px-5 max-md:py-[100px]">
      <div className="flex w-full items-stretch gap-[40px_100px] justify-between flex-wrap max-md:max-w-full">
        <div className="min-w-60 w-[324px]">
          <div className="flex w-full flex-col items-stretch text-sm text-[#1C1C1C] font-normal tracking-[-0.09px]">
            <div className="flex min-h-[25px] gap-2.5" />
            <img 
        src="/lovable-uploads/4a5c467a-9b5a-4ece-bba5-fcfefb5c6486.png"
        alt="FindMyCoFounder Logo"
        className="h-8 md:h-10 w-auto mx-auto object-contain"
      />
            <p className="text-[#1C1C1C] mt-2.5">
              What You Build Depends On Who You Build With.
            </p>
          </div>
          
          <form onSubmit={handleSubscribe} className="flex w-full gap-2 text-xs font-medium tracking-[-0.18px] mt-[77px] max-md:mt-10">
            <div className="flex items-center gap-2 text-[#787878] w-[227px]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="text-[#787878] self-stretch rounded w-full flex-1 shrink basis-[0%] bg-[#F7F5F6] my-auto px-4 py-2 border-none outline-none focus:ring-2 focus:ring-[#1C1C1C] focus:ring-opacity-20"
                required
              />
            </div>
            <button
              type="submit"
              className="text-[#F7F5F6] self-stretch rounded gap-2.5 whitespace-nowrap bg-[#1C1C1C] px-4 py-2 hover:bg-opacity-90 transition-all"
            >
              Subscribe
            </button>
          </form>
        </div>
        
        <div className="flex min-w-60 items-center gap-[40px_64px] text-sm text-[#1C1C1C]">
          <FooterLinkGroup
            title="FMCF"
            links={["Home", "About", "Pricing"]}
            width="w-[46px]"
          />
          <FooterLinkGroup
            title="Product"
            links={["Contact", "Blog", "Product"]}
            width="w-[52px]"
          />
          <FooterLinkGroup
            title="Policies"
            links={["Privacy", "Terms", "Sign Up"]}
            width="w-[52px]"
          />
        </div>
      </div>
    </footer>
  );
};
