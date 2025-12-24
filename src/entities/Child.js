import { Person } from './Person.js';
import { CONSTANTS } from '../config/constants.js';

export class Child extends Person {
  constructor(x, y) {
    super(x, y, CONSTANTS.CHILD_WIDTH, CONSTANTS.CHILD_HEIGHT, true);
  }
}