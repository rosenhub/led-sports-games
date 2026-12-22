/*! Racing
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {racing,racingInput,racingAdvance,racingPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Racing',make:racing,input:racingInput,advance:racingAdvance,prompt:racingPrompt,draw,
  goal:"Four laps through traffic. Shift when the revs are high.",a:"Shift",b:"Brake",how:"Left and right change lanes. Three close dodges earn turbo."})
