import { UserProfile } from '@clerk/nextjs';

export default function UserProfilePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
      <UserProfile 
        appearance={{
          elements: {
            card: 'shadow-lg',
            navbar: 'hidden',
          }
        }}
        routing="path" 
        path="/user-profile" 
      />
    </div>
  );
}