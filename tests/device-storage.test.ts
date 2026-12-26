import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  dropSession,
  lastClassCode,
  loadDevicePrefs,
  saveLastClassCode,
  saveLook,
  saveSession,
} from '../src/lib/deviceStorage.ts';

describe('những gì nhớ trên máy', () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('đổi sáng/tối ở thẻ chưa đăng nhập không làm thẻ khác mất phiên', () => {
    saveLook({ theme: 'light', soundEnabled: true, textSize: 'normal' });
    saveSession('phiên của thẻ kia');
    saveLook({ theme: 'dark', soundEnabled: false, textSize: 'normal' });
    expect(loadDevicePrefs()).toEqual({ token: 'phiên của thẻ kia', theme: 'dark', soundEnabled: false, textSize: 'normal' });
  });

  it('đăng xuất chỉ xóa đúng phiên của thẻ đó', () => {
    saveLook({ theme: 'dark', soundEnabled: true, textSize: 'normal' });
    saveSession('học sinh A');
    // Thẻ thứ hai đăng nhập học sinh B, rồi thẻ thứ nhất mới đăng xuất học sinh A
    saveSession('học sinh B');
    dropSession('học sinh A');
    dropSession(null);
    expect(loadDevicePrefs().token).toBe('học sinh B');
    dropSession('học sinh B');
    expect(loadDevicePrefs()).toEqual({ token: null, theme: 'dark', soundEnabled: true, textSize: 'normal' });
  });

  it('nhớ cỡ chữ qua đăng nhập, đăng xuất; giá trị lạ thì về cỡ vừa', () => {
    saveLook({ theme: 'light', soundEnabled: true, textSize: 'huge' });
    saveSession('học sinh A');
    dropSession('học sinh A');
    expect(loadDevicePrefs()).toEqual({ token: null, theme: 'light', soundEnabled: true, textSize: 'huge' });
    for (const textSize of ['toString', '', 3, null]) {
      store.set('pyhero_auth_v2', JSON.stringify({ textSize }));
      expect(loadDevicePrefs().textSize).toBe('normal');
    }
  });

  it('chuyển được dữ liệu lưu kiểu cũ, không lặp lại lần sau', () => {
    store.set('pyhero_state_v1', JSON.stringify({ theme: 'dark', soundEnabled: false, studentSession: { token: 'phiên cũ' } }));
    expect(loadDevicePrefs()).toEqual({ token: 'phiên cũ', theme: 'dark', soundEnabled: false, textSize: 'normal' });
    expect(store.has('pyhero_state_v1')).toBe(false);
    expect(loadDevicePrefs().token).toBe('phiên cũ');
  });

  it('dữ liệu hỏng hoặc trình duyệt chặn lưu thì vẫn mở được web', () => {
    const fresh = { token: null, theme: 'light', soundEnabled: true, textSize: 'normal' };
    store.set('pyhero_auth_v2', '{hỏng');
    expect(loadDevicePrefs()).toEqual(fresh);

    const blocked = () => {
      throw new Error('SecurityError');
    };
    vi.stubGlobal('window', { localStorage: { getItem: blocked, setItem: blocked, removeItem: blocked } });
    expect(loadDevicePrefs()).toEqual(fresh);
    expect(() => {
      saveSession('x');
      saveLook({ theme: 'dark', soundEnabled: true, textSize: 'normal' });
      dropSession('x');
      saveLastClassCode('DEMO10');
    }).not.toThrow();
    expect(lastClassCode()).toBeNull();
  });
});
