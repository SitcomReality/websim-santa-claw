import { Person } from './Person.js';
import { CONSTANTS } from '../config/constants.js';

export class Parent extends Person {
  constructor(x, y) {
    super(x, y, CONSTANTS.PARENT_WIDTH, CONSTANTS.PARENT_HEIGHT, false);
  }
}