import { Card, Switch, Typography } from 'antd';
import { useAppStore } from '@src/store/store';
import './SettingsPage.scss';

export default function SettingsPage() {
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const isDark = theme === 'dark';

  return (
    <section className="nt-settings-page">
      <Typography.Title level={2}>Settings</Typography.Title>

      <Card title="Appearance">
        <div className="nt-settings-row">
          <Typography.Text>Dark mode</Typography.Text>
          <Switch
            checked={isDark}
            onChange={toggleTheme}
            aria-label="Toggle dark mode"
          />
        </div>
      </Card>
    </section>
  );
}
