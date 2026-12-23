/*! Hockey
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {hockey,hockeyInput,hockeyAdvance,hockeyPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Hockey',make:hockey,input:hockeyInput,advance:hockeyAdvance,prompt:hockeyPrompt,draw,
  goal:"Pass across the ice and shoot before the goalie slides over.",a:"Shoot",b:"Fake",how:"An arrow passes that way. On defense you are the goalie, and A pokes at the puck. The goalie remembers your last few shots, so mix them up."})
