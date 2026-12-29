import { useEffect } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { RouterProvider, createBrowserRouter } from 'react-router';
import { routeObjects } from '@src/routes/routeObjects';
import { useAppStore } from '@src/store/store';

const router = createBrowserRouter(routeObjects);

export default function App() {
  const theme = useAppStore((state) => state.theme);

  // Keeps tokens.scss CSS variables in sync with Zustand theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ConfigProvider
      theme={{
        algorithm:
          theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      }}
    >
      <RouterProvider router={router} />
    </ConfigProvider>
  );
}
