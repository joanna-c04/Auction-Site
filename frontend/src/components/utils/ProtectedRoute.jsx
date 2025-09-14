import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { AuthContext } from '../../context/AuthContext';

const ProtectedRoute = ({ component: Component, allowedRoles, ...rest }) => {
  const { user, fetchUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      if (!user) {
        await fetchUser();
      }
      setLoading(false);
    };

    checkUser();
  }, [user, fetchUser]);

  useEffect(() => {
    if (!loading && (!user || !allowedRoles.includes(user.role))) {
      navigate('/unauthorised');
    }
  }, [user, navigate, allowedRoles, loading]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return <Component {...rest} />;
};

export default ProtectedRoute;