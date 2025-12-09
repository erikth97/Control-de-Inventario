import { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Dashboard } from '@/pages/Dashboard';
import { Products } from '@/pages/Products';
import { Entry } from '@/pages/Entry';
import { Exit } from '@/pages/Exit';
import { Labels } from '@/pages/Labels';
import { Scanner } from '@/pages/Scanner';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <Products />;
      case 'entry':
        return <Entry />;
      case 'exit':
        return <Exit />;
      case 'labels':
        return <Labels />;
      case 'scanner':
        return <Scanner />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
