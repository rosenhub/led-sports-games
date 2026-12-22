/*! Boxing
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {boxing,boxingInput,boxingAdvance,boxingPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Boxing',make:boxing,input:boxingInput,advance:boxingAdvance,prompt:boxingPrompt,draw,
  goal:"Hit where his glove is not. Block, then hit back for double.",a:"High",b:"Low",how:"A punches high, B punches low. Up and down block. Left leans away, right fakes."})
