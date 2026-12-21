import { AppUISettingsContext } from '@app/appUISettings';
import {
  faArrowUp,
  faCog,
  faHome,
  faInfo,
  faLanguage,
  faList,
  faSearch,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Badge, type BadgeProps, Button, Dropdown } from 'antd';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { AppearancePopoverButton } from './AppearanceControls';
import logo from './assets/logo-white.svg';
/// #if APP
import { openCommandPalette } from './CommandPalette';
import { usePhoenixUpdate } from './shared/usePhoenixUpdate';
/// #else
import { appLanguages } from '@app/constants/languages';
import { setLanguage } from '@app/i18n';
import { writeStoredValue } from '@app/utils';
import ButtonLink from './shared/ButtonLink';
/// #endif

const HeaderBar = styled.div`
  position: relative;
  z-index: 20;
  width: 100%;
  background: var(--whui-header-bg);
  backdrop-filter: blur(var(--whui-surface-blur));
  -webkit-backdrop-filter: blur(var(--whui-surface-blur));
  border-bottom: 1px solid var(--whui-divider);
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: var(--whui-header-padding-y, 12px) 20px;
  column-gap: 16px;
  row-gap: 8px;
  margin: 0 auto;
  width: 100%;
  max-width: var(--whui-max-width);
`;

const HeaderLogo = styled.div`
  margin-inline-end: auto;
  font-size: 24px;
  line-height: 1;
  letter-spacing: 0.01em;
  white-space: nowrap;
  font-family: Oxanium;
  user-select: none;
  color: var(--whui-logo-color);
`;

// The logo is a monochrome silhouette rendered via a CSS mask so it can be
// tinted with `currentColor`, letting it follow the surrounding text color
// (including the theme and hover color) the same way the adjacent wordmark does.
const LogoMark = styled.span`
  display: inline-block;
  width: 40px;
  height: 40px;
  vertical-align: middle;
  margin-inline-end: 8px;
  background-color: currentColor;
  -webkit-mask: url(${logo}) center / contain no-repeat;
  mask: url(${logo}) center / contain no-repeat;
  transition: transform 0.18s ease, background-color 0.18s ease;

  @media (forced-colors: active) {
    background-color: CanvasText;
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
`;

const HeaderButtonsWrapper = styled.nav`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 10px;
  background: var(--whui-chip-bg);
  border: 1px solid var(--whui-border);
`;

const NavButton = styled(Button)<{ $active: boolean }>`
  && {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border-radius: 7px;
    height: 32px;
    padding-inline: 12px;
    font-weight: ${({ $active }) => ($active ? 600 : 500)};
    border-color: ${({ $active }) =>
      $active ? 'var(--whui-accent-border)' : 'transparent'};
    background: ${({ $active }) =>
      $active ? 'var(--whui-accent-soft)' : 'transparent'};
    color: ${({ $active }) =>
      $active ? 'var(--whui-text)' : 'var(--whui-text-secondary)'};
    box-shadow: none;
    transition: background-color 0.15s ease, color 0.15s ease,
      border-color 0.15s ease;

    &:hover {
      background: ${({ $active }) =>
        $active ? 'var(--whui-accent-soft-hover)' : 'var(--whui-hover-bg)'};
      color: var(--whui-text);
      border-color: ${({ $active }) =>
        $active ? 'var(--whui-accent-border)' : 'transparent'};
    }

    ${({ $active }) =>
      $active &&
      css`
        svg {
          color: var(--whui-primary);
        }
      `}
  }
`;

const HeaderLogoLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  color: var(--whui-logo-color);

  &:hover {
    color: var(--whui-logo-color-hover);
    ${LogoMark} {
      transform: scale(1.04);
    }
  }

  @media (forced-colors: active) {
    ${LogoMark} {
      background-color: LinkText;
    }
  }
`;

const HeaderLogoButton = styled.button`
  display: inline-flex;
  align-items: center;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  cursor: pointer;

  &:hover {
    color: var(--whui-logo-color-hover);
    ${LogoMark} {
      transform: scale(1.04);
    }
  }

  @media (forced-colors: active) {
    ${LogoMark} {
      background-color: ButtonText;
    }
  }
`;

const CommandTriggerButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--whui-border);
  background: var(--whui-chip-bg);
  color: var(--whui-text-secondary);
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover {
    color: var(--whui-text);
    border-color: var(--whui-border-hover);
    background: var(--whui-hover-bg);
  }

  kbd {
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid var(--whui-border-strong);
    background: var(--whui-card-background-color);
    font-size: 10px;
    font-family: monospace;
    color: var(--whui-text-muted);
  }
`;

const UpdatePillButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--whui-accent-border);
  background: var(--whui-accent-soft);
  color: var(--whui-primary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    transform 0.15s ease;

  &:hover {
    background: var(--whui-accent-soft-hover);
    transform: translateY(-1px);
  }
`;

const LogoTextHidden = styled.span`
  visibility: hidden;
`;

const LogoEdition = styled.span`
  margin-inline-start: 0.28em;
  color: var(--whui-primary);
  font-weight: 500;
  letter-spacing: 0.02em;

  @media (forced-colors: active) {
    color: inherit;
  }
`;

/// #if APP
type HeaderButton = {
  text: string;
  route: string;
  icon: IconDefinition;
  testId: string;
  badge?: {
    status: NonNullable<BadgeProps['status']>;
    title?: string;
  };
};

function AppHeaderHosted() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { loggingEnabled } = useContext(AppUISettingsContext);
  const phoenixUpdate = usePhoenixUpdate();

  const buttons: HeaderButton[] = [
    {
      text: t('appHeader.home'),
      route: '/',
      icon: faHome,
      testId: 'nav-home',
    },
    {
      text: t('appHeader.explore'),
      route: '/mods-browser',
      icon: faList,
      testId: 'nav-explore',
    },
    {
      text: t('appHeader.settings'),
      route: '/settings',
      icon: faCog,
      testId: 'nav-settings',
      badge: loggingEnabled
        ? {
            status: 'warning',
            title: t('general.status.loggingEnabled'),
          }
        : undefined,
    },
    {
      text: t('appHeader.about'),
      route: '/about',
      icon: faInfo,
      testId: 'nav-about',
      badge: phoenixUpdate.updateAvailable
        ? {
            status: 'error',
            title: t('about.update.title'),
          }
        : undefined,
    },
  ];

  const isRouteActive = (route: string) => {
    if (route === '/') {
      return location.pathname === '/' || location.pathname.startsWith('/mods/');
    }
    return location.pathname === route || location.pathname.startsWith(route + '/');
  };

  return (
    <HeaderBar>
      <Header data-testid="app-header">
        <HeaderLogo>
          <HeaderLogoButton type="button" onClick={() => navigate('/')}>
            <LogoMark aria-hidden /> Windhawk{' '}
            <LogoEdition>Phoenix</LogoEdition>
          </HeaderLogoButton>
        </HeaderLogo>
        <HeaderRight>
          <HeaderButtonsWrapper aria-label="Primary navigation">
            {buttons.map(({ text, route, icon, testId, badge }) => {
              const active = isRouteActive(route);
              return (
                <Badge
                  key={route}
                  dot={!!badge}
                  status={badge?.status}
                  title={badge?.title}
                  offset={[-4, 4]}
                >
                  <NavButton
                    type="text"
                    $active={active}
                    data-testid={testId}
                    onClick={() => navigate(route)}
                  >
                    <FontAwesomeIcon icon={icon} />
                    {text}
                  </NavButton>
                </Badge>
              );
            })}
          </HeaderButtonsWrapper>
          {phoenixUpdate.updateAvailable && (
            <UpdatePillButton
              type="button"
              data-testid="header-update-pill"
              onClick={() => navigate('/about')}
              title={
                phoenixUpdate.latestVersion
                  ? (t('about.update.titleWithVersion', {
                      version: phoenixUpdate.latestVersion,
                      defaultValue: 'Update available: v{{version}}',
                    }) as string)
                  : (t('about.update.title') as string)
              }
            >
              <FontAwesomeIcon icon={faArrowUp} />
              <span>
                {t('about.update.headerPill', {
                  defaultValue: 'Update',
                })}
              </span>
            </UpdatePillButton>
          )}
          <CommandTriggerButton
            type="button"
            data-testid="header-command-palette-button"
            aria-label={
              t('commandPalette.triggerLabel', {
                defaultValue: 'Command Palette (Ctrl+K)',
              }) as string
            }
            onClick={openCommandPalette}
          >
            <FontAwesomeIcon icon={faSearch} />
            <kbd>Ctrl+K</kbd>
          </CommandTriggerButton>
          <AppearancePopoverButton />
        </HeaderRight>
      </Header>
    </HeaderBar>
  );
}
/// #else
type HeaderButtonWebsite = {
  text: string;
  route: string;
  icon: IconDefinition;
};

function AppHeaderBrowser() {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const buttons: HeaderButtonWebsite[] = [
    {
      text: t('appHeader.home'),
      route: '/',
      icon: faHome,
    },
    {
      text: t('website.appHeader.mods'),
      route: '/mods',
      icon: faList,
    },
    {
      text: t('website.appHeader.links'),
      route: '/links',
      icon: faInfo,
    },
  ];

  const handleLanguageChange = (languageCode: string) => {
    setLanguage(languageCode);
    writeStoredValue('windhawk-language', languageCode);
  };

  const languageMenuItems = [
    ...appLanguages.map(([code, name]) => ({
      key: code,
      label: name,
    })),
    { type: 'divider' as const },
    {
      key: 'contribute',
      label: (
        <a href="https://github.com/ramensoftware/windhawk/wiki/Translations">
          {t('website.appHeader.contributeTranslation')}
        </a>
      ),
    },
  ];

  return (
    <HeaderBar>
      <Header>
        <HeaderLogo>
          {location.pathname === '/' ? (
            <>
              <HeaderLogoLink to="/">
                <LogoMark role="img" aria-label="Windhawk Phoenix" />
              </HeaderLogoLink>
              <LogoTextHidden> Windhawk Phoenix</LogoTextHidden>
            </>
          ) : (
            <HeaderLogoLink to="/">
              <LogoMark aria-hidden /> Windhawk{' '}
              <LogoEdition>Phoenix</LogoEdition>
            </HeaderLogoLink>
          )}
        </HeaderLogo>
        <HeaderRight>
          <HeaderButtonsWrapper>
            {buttons.map(({ text, route, icon }) => (
              <ButtonLink
                key={route}
                to={route}
                type={
                  location.pathname.replace(/\/+$/, '') ===
                  route.replace(/\/+$/, '')
                    ? 'primary'
                    : 'text'
                }
              >
                <FontAwesomeIcon icon={icon} />
                {text}
              </ButtonLink>
            ))}
          </HeaderButtonsWrapper>
          <Dropdown
            menu={{
              style: { maxHeight: '400px', overflowY: 'auto' },
              items: languageMenuItems,
              selectedKeys: [i18n.language],
              onClick: ({ key }) => {
                if (key !== 'contribute') {
                  handleLanguageChange(key);
                }
              },
            }}
            trigger={['click']}
          >
            <Button
              type="text"
              title={t('website.appHeader.language')}
              aria-label={t('website.appHeader.language')}
            >
              <FontAwesomeIcon icon={faLanguage} />
            </Button>
          </Dropdown>
          <AppearancePopoverButton />
        </HeaderRight>
      </Header>
    </HeaderBar>
  );
}
/// #endif

declare const WEBPACK_IS_APP: boolean;

function AppHeader() {
  return WEBPACK_IS_APP ? <AppHeaderHosted /> : <AppHeaderBrowser />;
}

export default AppHeader;
