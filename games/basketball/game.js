/*! Basketball
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {basketball,basketballInput,basketballAdvance,basketballPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Basketball',make:basketball,input:basketballInput,advance:basketballAdvance,prompt:basketballPrompt,draw,
  goal:"Get open, shoot, and chase the rebound.",a:"Shoot",b:"Pass",how:"Move with the arrows. On defense, step into the ball to steal it. A switches players."})
