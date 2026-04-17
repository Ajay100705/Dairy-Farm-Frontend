import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useUIStore } from '@/store';
import { cn } from '@/lib/utils';

export function MainLayout() {
  const { sidebarOpen } = useUIStore();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar />
      
      <motion.main
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className={cn(
          'min-h-screen pt-16 transition-all duration-300',
          sidebarOpen ? 'pl-[260px]' : 'pl-[80px]'
        )}
      >
        <div className="p-4 lg:p-6">
          <Outlet />
        </div>
      </motion.main>
    </div>
  );
}
