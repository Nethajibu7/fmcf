
// import React from 'react';
// import { X } from 'lucide-react';
// import {
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog';
// import { SocialAuthButtons } from './SocialAuthButtons';
// import { SignupForm } from './SignupForm';

// interface SignupModalProps {
//   onClose: () => void;
// }

// export const SignupModal: React.FC<SignupModalProps> = ({ onClose }) => {
//   return (
//     <DialogContent className="sm:max-w-md bg-white rounded-2xl shadow-2xl border-0 p-0 overflow-hidden">
//       <div className="p-8">
//         <DialogHeader className="text-center mb-8">
//           <button
//             onClick={onClose}
//             className="absolute right-6 top-6 p-2 hover:bg-gray-100 rounded-full transition-colors"
//           >
//             <X className="h-5 w-5 text-gray-400" />
//           </button>
//           <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">
//             Sign up
//           </DialogTitle>
//           <p className="text-gray-600">Join thousands of professionals</p>
//         </DialogHeader>

//         <SocialAuthButtons />
//         <SignupForm onSubmitSuccess={onClose} />
//       </div>
//     </DialogContent>
//   );
// };
