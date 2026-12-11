import { formatTime } from './formatTime';

describe('formatTime', () => {
  it('formats zero and sub-second times', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(999)).toBe('0:00');
  });

  it('pads seconds below ten', () => {
    expect(formatTime(5000)).toBe('0:05');
  });

  it('formats minutes and seconds', () => {
    expect(formatTime(65_000)).toBe('1:05');
    expect(formatTime(125_000)).toBe('2:05');
  });

  it('keeps counting minutes beyond an hour', () => {
    expect(formatTime(3_600_000)).toBe('60:00');
    expect(formatTime(3_661_000)).toBe('61:01');
  });
});
