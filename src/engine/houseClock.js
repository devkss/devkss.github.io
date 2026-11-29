// Reusable Live & Simulated House Clock Engine for www.biddyboo.co.uk (V1.18)
// Drives the interactive kitchen wall digital clock & date, and provides a single
// future-proof time source (window.BiddyBoo.houseClock) for time-based & seasonal house events!

(function (global) {
const DAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTHS_TITLE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

class HouseClock {
  constructor() {
    this._offsetMs = 0;
    this._simulated = false;
    this._listeners = new Set();

    // Optional URL parameter override for testing future time-based scenes: ?time=2026-12-25T20:15
    try {
      const params = new URLSearchParams(window.location.search);
      const timeParam = params.get('time');
      if (timeParam) {
        const parsed = this.parseLocalDateTimeString(timeParam);
        if (parsed) {
          this._offsetMs = parsed.getTime() - Date.now();
          this._simulated = true;
        }
      }
    } catch (_) {}
  }

  /** Parse 'YYYY-MM-DD' + 'HH:MM' (or ISO-like 'YYYY-MM-DDTHH:MM') in local timezone */
  parseLocalDateTimeString(str) {
    if (!str || typeof str !== 'string') return null;
    const m = str.trim().match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (!m) return null;
    const d = new Date(
      Number(m[1]),
      Number(m[2]) - 1,
      Number(m[3]),
      Number(m[4]),
      Number(m[5]),
      m[6] ? Number(m[6]) : 0,
      0
    );
    return Number.isNaN(d.getTime()) ? null : d;
  }

  /** Returns the active House Date (ticks forward smoothly even in Simulated Mode!) */
  getNow() {
    return this._simulated ? new Date(Date.now() + this._offsetMs) : new Date();
  }

  isSimulated() {
    return this._simulated;
  }

  /** Set a custom simulated date & time (keeps ticking second-by-second from this point!) */
  setCustomDateTime(dateObjOrStr) {
    const target = dateObjOrStr instanceof Date
      ? dateObjOrStr
      : this.parseLocalDateTimeString(String(dateObjOrStr));
    if (!target || Number.isNaN(target.getTime())) return false;
    this._offsetMs = target.getTime() - Date.now();
    this._simulated = true;
    this._notify();
    return true;
  }

  /** Set custom date + time strings directly from HTML <input type="date"> and <input type="time"> */
  setFromInputs(dateStr, timeStr) {
    if (!dateStr || !timeStr) return false;
    return this.setCustomDateTime(`${dateStr}T${timeStr}`);
  }

  /** Immediately revert back to real live system date & time */
  resetToLive() {
    this._offsetMs = 0;
    this._simulated = false;
    this._notify();
  }

  /** Subscribe any future time-based behavior (day/night lighting, meals, holidays, visitors) */
  onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _notify() {
    const snapshot = this.getSnapshot();
    for (const fn of this._listeners) {
      try { fn(snapshot); } catch (_) {}
    }
  }

  /** Convenient formatted values for both the kitchen wall LCD and Time Control modal */
  getSnapshot() {
    const d = this.getNow();
    const hh = pad2(d.getHours());
    const mm = pad2(d.getMinutes());
    const ss = pad2(d.getSeconds());
    const dayShort = DAYS_SHORT[d.getDay()];
    const dayLong = DAYS_LONG[d.getDay()];
    const dd = pad2(d.getDate());
    const monShort = MONTHS_SHORT[d.getMonth()];
    const monTitle = MONTHS_TITLE[d.getMonth()];
    const yyyy = d.getFullYear();

    return {
      date: d,
      simulated: this._simulated,
      hh,
      mm,
      ss,
      colonOn: d.getSeconds() % 2 === 0,
      time24: `${hh}:${mm}`,
      timeFull: `${hh}:${mm}:${ss}`,
      wallDate: `${dayShort} ${dd} ${monShort}`,
      longDate: `${dayLong}, ${d.getDate()} ${monTitle} ${yyyy}`,
      inputDate: `${yyyy}-${pad2(d.getMonth() + 1)}-${dd}`,
      inputTime: `${hh}:${mm}`,
    };
  }
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.HouseClock = HouseClock;
global.BiddyBoo.houseClock = new HouseClock();
})(window);
