import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

import App from '../../src/App';
import { BLOG_POSTS } from '../../src/data/persolContent';
import { t } from '../../src/lib/lang';

import { HomeView } from '../../src/views/HomeView';
import { AiSolutionsView } from '../../src/views/AiSolutionsView';
import { BiSolutionsView } from '../../src/views/BiSolutionsView';
import { WebAppsView } from '../../src/views/WebAppsView';
import { BpmSolutionsView } from '../../src/views/BpmSolutionsView';
import { ProjectsView } from '../../src/views/ProjectsView';
import { BlogView } from '../../src/views/BlogView';
import { AboutView } from '../../src/views/AboutView';
import { ContactView } from '../../src/views/ContactView';

const noop = () => {};

const renderView = (View, props) => render(<View {...props} />);

const expectText = (container, pattern) => expect(container.textContent).toMatch(pattern);

describe('views render', () => {
  it('HomeView renders the terminal dashboard', () => {
    const { container } = renderView(HomeView, {
      lang: 'fa',
      setCurrentTab: noop,
      onOpenAiPortal: noop,
      onOpenProposalModal: noop,
      onSelectArticle: noop,
    });
    expectText(container, /پارسال|persol/i);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
  });

  it('AiSolutionsView renders AI solution content', () => {
    const { container } = renderView(AiSolutionsView, {
      lang: 'fa',
      onOpenAiPortal: noop,
      onOpenProposalModal: noop,
    });
    expectText(container, /هوش مصنوعی|AI/i);
  });

  it('BiSolutionsView renders BI content with charts', () => {
    const { container } = renderView(BiSolutionsView, {
      lang: 'fa',
      onOpenProposalModal: noop,
      onOpenCatalogModal: noop,
    });
    expectText(container, /هوش تجاری|BI/i);
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(0);
  });

  it('WebAppsView renders web-app content', () => {
    const { container } = renderView(WebAppsView, {
      lang: 'fa',
      onOpenProposalModal: noop,
      onOpenCatalogModal: noop,
    });
    expectText(container, /وب|app/i);
  });

  it('BpmSolutionsView renders BPM content', () => {
    const { container } = renderView(BpmSolutionsView, {
      lang: 'fa',
      onOpenProposalModal: noop,
      onOpenCatalogModal: noop,
    });
    expectText(container, /BPM|فرآیند/i);
  });

  it('ProjectsView renders the client projects list', () => {
    const { container } = renderView(ProjectsView, { lang: 'fa', onOpenProposalModal: noop });
    expectText(container, /پروژه|project/i);
  });

  it('BlogView renders the blog post list', () => {
    const { container } = renderView(BlogView, { lang: 'fa', onOpenProposalModal: noop });
    const firstTitle = t('fa', `content.posts.${BLOG_POSTS[0].id}.title`);
    expectText(container, new RegExp(firstTitle.slice(0, 12), 'i'));
  });

  it('AboutView renders company info', () => {
    const { container } = renderView(AboutView, { lang: 'fa', onOpenProposalModal: noop });
    expectText(container, /پارسال|persol/i);
  });

  it('ContactView renders contact details', () => {
    const { container } = renderView(ContactView, { lang: 'fa', onOpenProposalModal: noop });
    expectText(container, /پرسال|persol|تماس/i);
  });
});

describe('App shell', () => {
  it('renders the boot sequence and completes into the main UI', async () => {
    const { container } = render(<App />);
    expect(container.textContent).toMatch(/بارگذاری|تایید|KERNEL|BOOT|INITIALIZING/i);

    await waitFor(
      () => {
        expect(screen.getAllByRole('button').length).toBeGreaterThan(5);
      },
      { timeout: 8000 }
    );
  });

  it('renders without any required props (SPA root)', () => {
    const { unmount } = render(<App />);
    expect(document.body).toBeTruthy();
    unmount();
  });
});
