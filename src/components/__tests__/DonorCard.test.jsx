import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DonorCard from '../DonorCard';

describe('DonorCard Component', () => {
  const mockDonor = {
    id: 1,
    name: 'Aarav Sharma',
    city: 'Mumbai',
    bloodGroup: 'O+',
    available: true,
    requested: false,
  };

  it('renders donor name, blood group, and city', () => {
    render(<DonorCard donor={mockDonor} onRequest={() => {}} onViewDetails={() => {}} />);
    expect(screen.getByText('Aarav Sharma')).toBeDefined();
    expect(screen.getByText('O+')).toBeDefined();
    expect(screen.getByText('Mumbai')).toBeDefined();
  });

  it('calls onRequest callback when request button is clicked', () => {
    const handleRequest = vi.fn();
    render(<DonorCard donor={mockDonor} onRequest={handleRequest} onViewDetails={() => {}} />);
    fireEvent.click(screen.getByText('Request Donor'));
    expect(handleRequest).toHaveBeenCalledWith(1);
  });

  it('does not call onRequest when the donor is unavailable', () => {
    const handleRequest = vi.fn();
    render(
      <DonorCard
        donor={{ ...mockDonor, available: false }}
        onRequest={handleRequest}
        onViewDetails={() => {}}
      />
    );
    const button = screen.getByRole('button', { name: /Request Aarav Sharma/i });
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(handleRequest).not.toHaveBeenCalled();
  });

  it('opens details when the details button is clicked', () => {
    const handleView = vi.fn();
    render(<DonorCard donor={mockDonor} onRequest={() => {}} onViewDetails={handleView} />);
    fireEvent.click(screen.getByRole('button', { name: 'View details' }));
    expect(handleView).toHaveBeenCalledWith(mockDonor);
  });
});
