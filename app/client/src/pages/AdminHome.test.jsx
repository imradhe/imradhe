import { it, expect, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AdminHome } from './Admin';
vi.mock('../original/useOriginalPage', () => ({ default: vi.fn(), adminStyles: [], loadScript: vi.fn() }));

it('shows useful editor shortcuts in the home content and opens the new-post editor', () => {
  render(<MemoryRouter initialEntries={['/admin']}><Routes><Route path="/admin" element={<AdminHome/>}/><Route path="/admin/posts/new" element={<h1>New post editor</h1>}/></Routes></MemoryRouter>);
  const home = within(screen.getByRole('main'));
  expect(home.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  for (const title of ['Writing', 'Portfolio', 'Profile and documents']) expect(home.getByRole('heading', { name: title })).toBeInTheDocument();
  expect(home.getByRole('link', { name: 'CV and Resume' })).toHaveAttribute('href', '/admin/documents');
  expect(home.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/admin/entries/project');
  fireEvent.click(home.getByRole('link', { name: 'New blog post' }));
  expect(screen.getByRole('heading', { name: 'New post editor' })).toBeInTheDocument();
});
