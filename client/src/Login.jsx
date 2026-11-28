import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';
import LoginModal from './modals/LoginModal';
import { useDate } from './contexts/DateContext';
import ToastNotification, { useToast } from './utils/ToastNotification';

const Login = () => {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [message, setMessage] = useState(null);
  const inAction = useRef(false);

  const { toast, showToast, closeToast } = useToast();
  const { isAuthenticated, isLoading, user, login, logout } = useAuth();
  const { setDayOffset } = useDate();

  useEffect(() => {
    // Component initialization - no localStorage message handling needed
    // since we show toasts directly now
  }, [showToast]);
  
  const openLoginModal = () => {
    setIsLoginModalOpen(true);
    setMessage(null);
  };

  const closeLoginModal = () => setIsLoginModalOpen(false);

  const handleLogin = async (data) => {
    if (inAction.current) return;
    inAction.current = true;
    setMessage(null);

    try {
      const result = await login(data);
      if (result.success) {
        setDayOffset(0); // reset day offset
        closeLoginModal();
        showToast('Logged in as an administrator', 'success');
      } else {
        setMessage("Username or password incorrect");
      }
    } catch (error) {
      setMessage("Username or password incorrect");
    } finally {
      inAction.current = false;
    }
  };

  const handleLogout = async () => {
    if (inAction.current) return;
    inAction.current = true;

    try {
      const result = await logout();
      if (result.success) {
        setDayOffset(0); // reset day offset
        showToast('Logged out successfully', 'success');
      } else {
        showToast('Something went wrong while trying to log out.', 'error');
      }
    } catch (error) {
      showToast('Something went wrong while trying to log out.', 'error');
    } finally {
      inAction.current = false;
    }
  };

  return (
    <div className='board-div'>
      <h2>Teacher's Log In</h2>
      {isLoading ? <p>Loading ...</p> : isAuthenticated ? 
        <p>You are now logged in as {user?.username || 'an administrator'} and have administrative privileges.</p> 
        : 
        <p>Log in here to gain administrative privileges and add or make changes to notices!</p>
      }

      <button onClick={openLoginModal} disabled={isAuthenticated} className='green-button'>Log in</button>
      <button onClick={handleLogout} disabled={!isAuthenticated} className='danger-button'>Log out</button>
      {isLoginModalOpen && 
        <LoginModal onClose={closeLoginModal} onSubmit={handleLogin} isLoading={isLoading} message={message}/>
      }

      {toast && (
        <ToastNotification
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}
    </div>
  );
};

export default Login;
