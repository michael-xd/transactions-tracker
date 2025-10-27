import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import AddRecordForm from './AddRecordForm';
import transactionsReducer from 'store/slices/transactionsSlice';

const createMockStore = () =>
  configureStore({
    reducer: {
      transactions: transactionsReducer,
    },
  });

// Mock fetch globally for all tests
global.fetch = jest.fn();

describe('AddRecordForm Integration Test', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('displays validation errors for required fields', async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <AddRecordForm />
      </Provider>
    );

    const addButton = screen.getByRole('button', { name: /add/i });
    await user.click(addButton);

    expect(await screen.findByText('Payee is required')).toBeInTheDocument();
    expect(await screen.findByText('Amount is required')).toBeInTheDocument();
  });

  it('validates amount is numeric', async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <AddRecordForm />
      </Provider>
    );

    const payeeInput = screen.getByPlaceholderText(/payee/i);
    const amountInput = screen.getByPlaceholderText(/amount/i);

    await user.type(payeeInput, 'Test Payee');
    await user.type(amountInput, 'not-a-number');

    const addButton = screen.getByRole('button', { name: /add/i });
    await user.click(addButton);

    expect(await screen.findByText('Amount must be a number')).toBeInTheDocument();
  });

  it('accepts memo field as optional', async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <AddRecordForm />
      </Provider>
    );

    const payeeInput = screen.getByPlaceholderText(/payee/i);
    const amountInput = screen.getByPlaceholderText(/amount/i);
    const memoInput = screen.getByPlaceholderText(/memo/i);

    await user.type(payeeInput, 'Test Payee');
    await user.type(amountInput, '100');

    await user.click(memoInput);
    await user.tab();

    expect(screen.queryByText(/memo.*required/i)).not.toBeInTheDocument();
  });
});
