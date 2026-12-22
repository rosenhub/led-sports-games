/*! Baseball
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {baseball,baseballInput,baseballAdvance,baseballPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Baseball',make:baseball,input:baseballInput,advance:baseballAdvance,prompt:baseballPrompt,draw,
  goal:"Behind in the last inning, three outs to win it.",a:"Swing",b:"Bunt",how:"A swings, then every tap is a step round the bases. When you pitch: up fast, down slow, left and right curve, A straight."})
