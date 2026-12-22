/*! Tennis
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {tennis,tennisInput,tennisAdvance,tennisPrompt} from './rules.js'
import {draw} from './screen.js'
import {play} from '../../core/player.js'
play({title:'Tennis',make:tennis,input:tennisInput,advance:tennisAdvance,prompt:tennisPrompt,draw,
  goal:"Get to the brackets and swing as the ball arrives.",a:"Swing",b:"Lob",how:"Left and right move. Up goes to the net, down goes back."})
