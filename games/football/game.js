/*! Football
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {football,footballInput,footballAdvance,footballPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Football',make:football,input:footballInput,advance:footballAdvance,prompt:footballPrompt,draw,
  goal:"Gain ten yards in four downs. Any score wins the solo game.",a:"Run",b:"Kick",how:"Up and down change lanes. A runs a yard. B kicks on 4th down."})
