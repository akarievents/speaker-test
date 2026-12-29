declare name "testtones";
declare version "1.0.0";
declare author "Akari Events, Berlin";
declare license "MIT";
declare description "Test signals for checking a sound system: pink noise, sine, logarithmic sweep and low-passed noise for polarity checks. All signals are normalised to the same RMS level.";
import("stdfaust.lib");

// Controls
gate  = checkbox("[0]play");
sig   = nentry("[1]signal", 0, 0, 3, 1) : int;            // 0 pink noise, 1 sine, 2 sweep, 3 low noise
freq  = hslider("[2]freq[unit:Hz][scale:log]", 1000, 20, 20000, 0.01) : si.smoo;
level = hslider("[3]level[unit:dB]", -30, -60, -14, 0.1) : ba.db2linear : si.smoo;
left  = checkbox("[4]left") : si.smoo;
right = checkbox("[5]right") : si.smoo;
inv   = 1 - 2 * (checkbox("[6]invert") : si.smoo);         // 1 flips the right channel
T     = hslider("[7]time[unit:s]", 30, 5, 120, 1);

// 20 Hz to 20 kHz on a logarithmic scale, starts again whenever "play" is switched on
on     = int(gate);
pos    = ((+(1) : *(on)) ~ _) / (T * ma.SR) : min(1);     // integer counter, so there is no rounding drift
fsweep = 20 * pow(1000, pos) : hbargraph("[8]now[unit:Hz]", 20, 20000);

// Every signal has an RMS level of 1 before "level" is applied
kPink = 20;
kLow  = 30;
pink  = no.pink_noise * kPink;
low   = no.pink_noise : fi.lowpass(4, 250) : *(kLow);
sine  = os.osc(freq) * sqrt(2);
sweep = os.osc(fsweep) * sqrt(2);

amp     = level * (gate : si.smooth(ba.tau2pole(0.03)));
process = ba.selectn(4, sig, pink, sine, sweep, low) * amp <: *(left), *(right * inv);
