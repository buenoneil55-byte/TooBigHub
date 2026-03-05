import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import Layout from './components/Layout';
import Ordering from './pages/Ordering';
import OrderConfirmation from './pages/OrderConfirmation';
import Account from './pages/Account';
import Admin from './pages/Admin';
import Login from './pages/Login';
import { Toaster } from 'sonner';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Loading...</p>
    </div>
  );

  if (!session) return <><Login /><Toaster /></>;

  return (
    <>
      <Layout session={session}>
        <Routes>
          <Route path="/" element={<Navigate to="/ordering" />} />
          <Route path="/ordering" element={<Ordering session={session} />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/account" element={<Account session={session} />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </Layout>
      <Toaster />
    </>
  );
}