import { fireEvent, render, screen } from '@testing-library/react';
import { AppShowcase } from '../../src/components/AppShowcase';
import { CountUp } from '../../src/components/CountUp';
import { SystemsMap } from '../../src/components/SystemsMap';
import { ArticleReader } from '../../src/components/ArticleReader';
import faArticles from '../../src/lang/articles.fa.json';
import enArticles from '../../src/lang/articles.en.json';

describe('old-site content', () => {
  it('shows the final counter value in Persian digits', () => {
    render(<CountUp to={300} lang="fa" />);
    expect(screen.getByText('۳۰۰+')).toBeTruthy();
  });

  it('switches the management system details', () => {
    render(<SystemsMap lang="en" />);
    fireEvent.click(screen.getByRole('button', { name: /ERP/ }));
    expect(screen.getByRole('heading', { name: 'ERP deployment' })).toBeTruthy();
  });

  it('lists every shared app feature', () => {
    render(<AppShowcase lang="en" />);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(9);
  });

  it('reads an article one section at a time', () => {
    const post = { id: 'post-1', category: 'c', readTime: 'r', date: 'd', title: 'Title' };
    render(<ArticleReader lang="en" post={post} onBack={() => {}} onNext={() => {}} />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('1');
    expect(screen.getAllByText('Performance indicator', { selector: 'span' }).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Next section' }));
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('2');
  });

  it('keeps the same articles and sections in both languages', () => {
    const headings = (text) => text.split('\n').filter((line) => line.startsWith('#### ')).length;
    for (const id of ['post-1', 'post-2', 'post-3', 'post-4']) {
      expect(headings(enArticles[id])).toBe(headings(faArticles[id]));
    }
  });
});
