/* ===== Dangerous Delhi Dave v2 — the themes =====
   Written for this game: none of them is a tune from anywhere else. The notation is explained at the top of synth.js.
   A voice is [instrument, level, layer, shift]: the layer is 'base' unless it says otherwise, and the shift moves the
   whole voice by that many semitones.
   Like synth.js, this file is one function whose text can be handed to a worker.
*/
DDD.SONGS_MOD = function (D) {
  'use strict';
  var S = D.SYNTH.songs;
  function rep(bar, n) { var a = []; for (var i = 0; i < n; i++) a.push(bar); return a; }
  function four(x) { return x + ' ' + x + ' ' + x + ' ' + x; }

  // ---- Title: a baraat march. A wedding band's brass over oom-pah, in C with the flat seventh on the way down.
  (function () {
    var C = '-:2 e4+g4+c5:2', G7 = '-:2 d4+f4+b4:2', C7 = '-:2 e4+g4+bb4:2', F = '-:2 f4+a4+c5:2', D7 = '-:2 f#4+a4+c5:2', G = '-:2 d4+g4+b4:2';
    var beat = four('k s^ s s^'), roll = 'k s^ s s^ k s^ s s^ k s s s s s! s! s!', crash = 'y:16', none = '-:16';
    var a1 = 'e5:2 e5 f5 g5:4 g5:2 e5:2 c5:4', a2 = 'd5:2 d5 e5 f5:4 f5:2 d5:2 b4:4';
    S.title = {
      title: 'Baraat', bpm: 120, tune: 'c5',
      voices: { lead: ['brass', 0.5], low: ['brass', 0.3, 'base', -12], alto: ['brass', 0.3], pah: ['stab', 0.62], bass: ['bass', 0.32], drums: ['kit', 0.5], cym: ['kit', 0.4] },
      order: ['A', 'A2', 'B', 'A3'],
      parts: {
        A: {
          lead: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 bb5:2 a5:2 g5:2 f5:2', 'e5:4 d5:2 b4:2 c5:6 -:2'],
          low: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 bb5:2 a5:2 g5:2 f5:2', 'e5:4 d5:2 b4:2 c5:6 -:2'],
          pah: [four(C), four(G7), C + ' ' + C + ' ' + C + ' -:4', C + ' ' + G7 + ' ' + C + ' ' + C],
          bass: ['c3:4 g2:4 c3:4 g2:4', 'g2:4 d3:4 g2:4 d3:4', 'c3:4 g2:4 e3:4 c3:4', 'g2:4 g2:4 c3:4 g2:4'],
          drums: [beat, beat, beat, roll], cym: [crash, none, none, none]
        },
        A2: {
          lead: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 a5:2 f5:2 d5:2 b4:2', 'c5:4 -:4 c5:2 e5:2 g5:2 bb5:2'],
          low: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 a5:2 f5:2 d5:2 b4:2', 'c5:4 -:12'],
          pah: [four(C), four(G7), C + ' ' + C + ' ' + G7 + ' ' + G7, C + ' ' + C + ' ' + C7 + ' ' + C7],
          bass: ['c3:4 g2:4 c3:4 g2:4', 'g2:4 d3:4 g2:4 d3:4', 'c3:4 e3:4 g2:4 b2:4', 'c3:4 g2:4 c3:4 e3:4'],
          drums: [beat, beat, beat, roll], cym: [none, none, none, none]
        },
        B: {
          lead: ['a5:2 a5:2 a5 g5 f5:2 a5:2 c6:2 a5:4', 'g5:2 g5:2 g5 f5 e5:2 g5:2 c6:2 g5:4', 'f#5:2 a5:2 d6:2 c6:2 b5:2 a5:2 g5:2 a5:2', 'b5:4 a5:2 g5:2 f5:2 e5:2 d5:2 -:2'],
          pah: [four(F), four(C), D7 + ' ' + D7 + ' ' + G + ' ' + G, G7 + ' ' + G7 + ' -:8'],
          bass: ['f3:4 c3:4 f3:4 c3:4', 'c3:4 g2:4 c3:4 g2:4', 'd3:4 a2:4 g2:4 d3:4', 'g2:4 d3:4 g2:4 b2:4'],
          drums: [beat, beat, beat, roll], cym: [crash, none, none, none]
        },
        A3: {
          lead: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 d6:2 c6:2 b5:2 g5:2', 'c6:8 -:8'],
          alto: ['c5:2 c5 d5 e5:4 e5:2 c5:2 g4:4', 'b4:2 b4 c5 d5:4 d5:2 b4:2 g4:4', 'g4:2 c5:2 e5:2 g5:2 b5:2 a5:2 g5:2 d5:2', 'e5:8 -:8'],
          low: [a1, a2, 'c5:2 e5:2 g5:2 c6:2 d6:2 c6:2 b5:2 g5:2', 'c6:8 -:8'],
          pah: [four(C), four(G7), C + ' ' + C + ' -:4 ' + G, C + ' ' + C + ' -:8'],
          bass: ['c3:4 g2:4 c3:4 g2:4', 'g2:4 d3:4 g2:4 d3:4', 'c3:4 e3:4 g2:4 b2:4', 'c3:4 -:4 g2:2 g2:2 a2:2 b2:2'],
          drums: [beat, beat, beat, "k s^ s s^ k s^ s s^ s^ s^ s^ s^ s:0.5 s:0.5 s:0.5 s:0.5 s!:0.5 s!:0.5 s!:0.5 s!:0.5"], cym: [crash, none, none, none]
        }
      }
    };
  })();

  // ---- Purani Dilli: an old-city evening. A harmonium over a dholak's keherwa and handclaps, on the scale of Kafi
  // (D E F G A B C), with the four strings of a tanpura going round underneath.
  (function () {
    var k1 = 'dha:2 ge:2 na:2 te:2 na:2 ke:2 dhin:2 na:2', k2 = 'dha:2 ge na^ na:2 te:2 na:2 ke te^ dhin:2 na:2', fill = 'dha:2 ge:2 na:2 te te na:2 dha te te dhin na! na!';
    var tan = 'a3:4 d4:4 d4:4 d3:4', dr = 'd3+a3_:16', clap = '-:4 x:4 -:4 x:4', clap2 = '-:4 x:4 -:4 x:2 x:2';
    var l1 = 'd5:4 e5:2 f5:2 g5:4 f5:2 e5:2', l2 = 'f5:6 e5 d5 e5:4 -:4', l3 = 'f5:2 g5:2 a5:4 c6:2 b5:2 a5:4';
    S.purani = {
      title: 'Purani Dilli', bpm: 100, tune: 'd5',
      voices: { lead: ['reed', 0.5, 'base', -12], drone: ['drone', 0.29], tan: ['pluck', 0.39], dholak: ['kit', 0.5], clap: ['kit', 0.34] },
      order: ['A', 'A2', 'B', 'A3'],
      parts: {
        A: { lead: [l1, l2, l3, 'g5:2 f5:2 e5:2 f5 e5 d5:8'], drone: rep(dr, 4), tan: rep(tan, 4), dholak: [k1, k2, k1, fill], clap: rep(clap, 4) },
        A2: { lead: ['d5:4 e5:2 f5:2 g5:4 a5:2 g5:2', 'a5:6 b5 c6 d6:4 -:4', 'd6:2 c6:2 b5:2 a5:2 c6:2 b5:2 a5:2 g5:2', 'f5:2 a5:2 g5:2 f5:2 e5:2 d5:6'], drone: rep(dr, 4), tan: rep(tan, 4), dholak: [k1, k2, k1, fill], clap: rep(clap, 4) },
        B: { lead: ['a5:4 a5:2 b5:2 c6:4 b5:2 a5:2', 'b5:2 c6:2 d6:6 -:2 c6:2 b5:2', 'a5:2 b5:2 c6:2 d6:2 e6:4 d6:2 c6:2', 'b5:2 a5:2 g5:2 a5:2 b5 a5 g5:2 f5:4'], drone: rep(dr, 4), tan: rep(tan, 4), dholak: [k2, k2, k2, fill], clap: rep(clap2, 4) },
        A3: { lead: [l1, l2, l3, 'g5:2 f5:2 e5:2 f5 e5 d5:6 -:2'], drone: rep(dr, 4), tan: rep(tan, 4), dholak: [k1, k2, k1, fill], clap: rep(clap, 4) }
      }
    };
  })();

  // ---- Connaught Place: a Nineties pop shuffle in G, square waves on top. Underground in Palika the arcade
  // machines join in: that layer is rendered beside the rest and brought up when Dave goes down the escalator.
  (function () {
    var G = 'd4+g4+b4', Em = 'e4+g4+b4', C = 'e4+g4+c5', Dj = 'd4+f#4+a4', Bm = 'd4+f#4+b4';
    var skank = function (ch) { return four("-:2 " + ch + "':2"); }, bounce = function (lo, hi) { return four(lo + ':2 ' + hi + ':2'); };
    var arp = function (a, b, c) { return four(a + ' ' + b + ' ' + c + ' ' + b); };
    var beat = 'k:4 s:2 k:2 k:4 s:4', fill = 'k:4 s:2 k:2 k:2 s s s:2 s s', hat = 'h h^ h h^ h h^ h h^ h h^ h h^ h h^ h h^';
    var bG = bounce('g2', 'g3'), bE = bounce('e3', 'e4'), bC = bounce('c3', 'c4'), bD = bounce('d3', 'd4'), bB = bounce('b2', 'b3');
    var aG = arp('d6', 'g6', 'b6'), aE = arp('e6', 'g6', 'b6'), aC = arp('e6', 'g6', 'c7'), aD = arp('d6', 'f#6', 'a6'), aB = arp('d6', 'f#6', 'b6');
    S.cp = {
      title: 'Connaught Place', bpm: 108, swing: 0.2, tune: 'g5',
      voices: { lead: ['sq', 0.5], chord: ['pl', 0.35], bass: ['bass', 0.38], drums: ['kit', 0.8], hat: ['kit', 0.76], arp: ['bleep', 0.26, 'palika'] },
      order: ['A', 'A2', 'B', 'B2'],
      parts: {
        A: {
          lead: ['-:2 b4:2 d5:2 e5:2 d5:4 b4:2 d5:2', 'e5:3 d5:3 b4:2 a4:4 g4:2 a4:2', '-:2 c5:2 e5:2 g5:2 e5:4 c5:2 e5:2', 'f#5:3 e5:3 d5:2 a4:6 -:2'],
          chord: [skank(G), skank(Em), skank(C), skank(Dj)], bass: [bG, bE, bC, bD], drums: [beat, beat, beat, beat], hat: rep(hat, 4), arp: [aG, aE, aC, aD]
        },
        A2: {
          lead: ['-:2 b4:2 d5:2 e5:2 g5:4 e5:2 d5:2', 'e5:3 g5:3 e5:2 d5:4 b4:2 d5:2', '-:2 e5:2 g5:2 a5:2 g5:4 e5:2 g5:2', 'a5:3 g5:3 f#5:2 d5:4 -:4'],
          chord: [skank(G), skank(Em), skank(C), skank(Dj)], bass: [bG, bE, bC, bD], drums: [beat, beat, beat, fill], hat: rep(hat, 4), arp: [aG, aE, aC, aD]
        },
        B: {
          lead: ['e5:6 d5:2 c5:4 e5:4', 'f#5:6 e5:2 d5:4 f#5:4', 'd5:2 f#5:2 b5:4 a5:2 f#5:2 d5:4', 'e5:2 g5:2 b5:4 a5:2 g5:2 e5:4'],
          chord: [skank(C), skank(Dj), skank(Bm), skank(Em)], bass: [bC, bD, bB, bE], drums: [beat, beat, beat, beat], hat: rep(hat, 4), arp: [aC, aD, aB, aE]
        },
        B2: {
          lead: ['g5:3 g5:3 e5:2 c5:4 e5:4', 'a5:3 a5:3 f#5:2 d5:4 f#5:4', 'b5:4 a5:2 g5:2 e5:2 d5:2 b4:2 d5:2', 'e5:2 d5:2 b4:2 a4:2 d5:4 -:4'],
          chord: [skank(C), skank(Dj), skank(G), skank(Dj)], bass: [bC, bD, bG, bD], drums: [beat, beat, beat, fill], hat: rep(hat, 4), arp: [aC, aD, aG, aD]
        }
      }
    };
  })();

  // ---- The bosses: a tabla sprint. Teentaal, sixteen beats to the cycle, two bars to a cycle here; a shehnai-like
  // lead that slides between the notes of D E-flat F-sharp G A B-flat C; and at the end a phrase played three
  // times so that its last note is the first note of the next time round.
  (function () {
    var t1 = 'dha te^ dhin te^ dhin te^ dha te^ dha te^ dhin te^ dhin te^ dha te^', t2 = 'dha te^ tin te^ tin te^ na te^ na te^ dhin te^ dhin te^ dha te^';
    var oD = 'd3:2 d3:2 d4:2 d3:2 d3:2 d3:2 a3:2 d3:2', oA = 'a2:2 a2:2 a3:2 a2:2 a2:2 a2:2 g2:2 a2:2', dr = 'd3+a3_:16';
    var a1 = 'd5:4 ~eb5:2 ~d5:2 c5:2 d5:2 f#5:4', a2 = 'g5:2 ~f#5:2 eb5:2 d5:2 ~eb5 ~d5 c5:2 d5:4', a3 = 'd5:4 ~eb5:2 ~d5:2 f#5:2 g5:2 a5:4', a4 = 'bb5:2 ~a5:2 g5:2 f#5:2 ~g5 ~f#5 eb5:2 d5:4';
    S.boss = {
      title: 'Tabla sprint', bpm: 152, tune: 'd5',
      voices: { lead: ['whine', 0.5], bass: ['bass', 0.24], drone: ['drone', 0.32], tabla: ['kit', 0.5] },
      order: ['A', 'B', 'A', 'T'],
      parts: {
        A: { lead: [a1, a2, a3, a4], bass: rep(oD, 4), drone: rep(dr, 4), tabla: [t1, t2, t1, t2] },
        B: {
          lead: ['a5:2 a5:2 bb5:2 a5:2 d6:4 ~c6:2 ~bb5:2', 'a5:2 ~bb5:2 ~a5:2 g5:2 f#5:2 g5:2 a5:4', 'a5:2 a5:2 bb5:2 a5:2 d6:4 ~eb6:2 ~d6:2', 'c6:2 bb5:2 a5:2 g5:2 f#5:2 eb5:2 d5:4'],
          bass: [oA, oA, oA, 'g2:2 g2:2 a2:2 a2:2 bb2:2 bb2:2 c3:2 c3:2'], drone: rep(dr, 4), tabla: [t1, t2, t1, t2]
        },
        T: {
          lead: ['-:16', '-:16', 'a5 bb5 a5 g5 f#5:2 eb5:2 d5:2 -:2 a5 bb5 a5 g5', 'f#5:2 eb5:2 d5:2 -:2 a5 bb5 a5 g5 f#5:2 eb5:2'],
          bass: rep(oD, 4), drone: rep(dr, 4),
          tabla: ['dha:2 te te ke te dha:2 te te ke te dha:2 te te', 'na te te ke te na te te ke te dha:2 dha:2 dha:2', 'dha:2 te te ke te dha:2 -:2 dha:2 te te ke te', 'dha:2 -:2 dha:2 -:2 dha:2 te te ke te dha!:2']
        }
      }
    };
  })();

  // ---- Agrasen ki Baoli: still and echoing. A few plucked notes on a scale with a raised fourth (D E F# G# A B C#),
  // each answered by its own echo off the steps.
  S.baoli = {
    title: 'Baoli', bpm: 66, tune: 'd5',
    echo: { voices: ['lead'], time: 0.682, back: 0.46, mix: 0.6, tone: 2000 },
    voices: { lead: ['pluck', 0.6], drone: ['drone', 0.21] },
    order: ['A'],
    parts: {
      A: {
        lead: ['d5:8 a5:4 g#5:4', 'f#5:8 -:4 e5:4', 'd5:4 f#5:4 a5:8', 'g#5:6 f#5:2 e5:8', 'a5:8 c#6:4 b5:4', 'a5:8 -:4 g#5:4', 'f#5:4 e5:4 d5:8', '-:8 a4:4 d5:4'],
        drone: rep('d3+a3_:16', 8)
      }
    }
  };
};
DDD.SONGS_MOD(DDD);
