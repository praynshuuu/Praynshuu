import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DataProvider, useData } from './context/DataContext.jsx';
import ConnectGoogle from './components/ConnectGoogle.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Pipeline from './pages/Pipeline.jsx';
import Sequences from './pages/Sequences.jsx';
import Calling from './pages/Calling.jsx';
import Emails from './pages/Emails.jsx';

const TITLES = {
  '/': 'Daily Dashboard',
  '/pipeline': 'Pipeline Board',
  '/sequences': 'Sequence Tracker',
  '/calling': 'Cold Calling',
  '/emails': 'Email Rotation',
};

function Shell() {
  const { connected } = useData();
  if (!connected) return <ConnectGoogle />;

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout title={TITLES['/']}>
            <Home />
          </Layout>
        }
      />
      <Route
        path="/pipeline"
        element={
          <Layout title={TITLES['/pipeline']}>
            <Pipeline />
          </Layout>
        }
      />
      <Route
        path="/sequences"
        element={
          <Layout title={TITLES['/sequences']}>
            <Sequences />
          </Layout>
        }
      />
      <Route
        path="/calling"
        element={
          <Layout title={TITLES['/calling']}>
            <Calling />
          </Layout>
        }
      />
      <Route
        path="/emails"
        element={
          <Layout title={TITLES['/emails']}>
            <Emails />
          </Layout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <DataProvider>
      <Shell />
    </DataProvider>
  );
}
