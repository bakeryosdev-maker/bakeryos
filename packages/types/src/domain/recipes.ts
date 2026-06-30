export interface Recipe {
  id: string;
  organizationId?: string;
  name: string;
  recipeCode?: string;
  productId?: string;
  productName?: string;
  description?: string;
  yieldQuantity: number;
  yieldUnit: string;
  instructions?: string;
  prepTime?: number;
  cookTime?: number;
  isActive: boolean;
  ingredients: RecipeIngredient[];
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface RecipeIngredient {
  id: string;
  recipeId: string;
  ingredientId: string;
  ingredientName?: string;
  quantity: number;
  unit: string;
  wastagePercentage: number;
  sortOrder: number;
  createdAt: string;
}

export interface Ingredient {
  id: string;
  organizationId?: string;
  name: string;
  sku?: string;
  category?: string;
  unit: string;
  costPerUnit: number;
  stockQuantity: number;
  minimumStock: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  deletedAt?: string;
}

export interface RecipeStep {
  stepNumber: number;
  description: string;
  duration?: number;
  temperature?: number;
}
