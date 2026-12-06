import { useContext } from 'react';
import { CustomerSessionContext } from '@/contexts/CustomerSessionContext';

export const useCustomerSession = () => {
  const context = useContext(CustomerSessionContext);
  if (!context) {
    throw new Error('useCustomerSession must be used within a CustomerSessionProvider');
  }
  return context;
};
