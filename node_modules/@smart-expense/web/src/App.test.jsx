import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from './pages/Dashboard';
describe('Dashboard', () => {
  it('renders overview KPIs and empty states', () => {
    render(<Dashboard currency="INR" summary={{monthIncome:0,monthSpend:0,net:0,byCategory:[],dailyCashflow:[],budgetStatus:[]}} />);
    expect(screen.getByText('Your financial overview')).toBeInTheDocument();
    expect(screen.getByText('Monthly income')).toBeInTheDocument();
    expect(screen.getByText('No spending data yet.')).toBeInTheDocument();
  });
});
