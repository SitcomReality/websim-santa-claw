export const CollisionCategories = {
  SLEIGH: 0x0001,
  ARM: 0x0002,
  CLAW: 0x0004,
  PERSON: 0x0008,
  STRUCTURE: 0x0010,
  SACK: 0x0020,
  GROUND: 0x0040
};

export function getClawCollision() {
  return {
    category: CollisionCategories.CLAW,
    mask: CollisionCategories.PERSON | CollisionCategories.STRUCTURE | CollisionCategories.GROUND
  };
}

export function getArmCollision() {
  return {
    category: CollisionCategories.ARM,
    mask: CollisionCategories.STRUCTURE | CollisionCategories.GROUND
  };
}

export function getSleighCollision() {
  return {
    category: CollisionCategories.SLEIGH,
    mask: CollisionCategories.STRUCTURE | CollisionCategories.GROUND
  };
}

export function getPersonCollision() {
  return {
    category: CollisionCategories.PERSON,
    mask: CollisionCategories.CLAW | CollisionCategories.STRUCTURE | CollisionCategories.GROUND | CollisionCategories.PERSON
  };
}

export function getStructureCollision() {
  return {
    category: CollisionCategories.STRUCTURE,
    mask: CollisionCategories.CLAW | CollisionCategories.ARM | CollisionCategories.PERSON | CollisionCategories.SLEIGH | CollisionCategories.GROUND
  };
}