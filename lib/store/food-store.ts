import { create } from 'zustand';
import { FoodItem } from '@/types/food';

interface FoodStore {
  selectedFoods: FoodItem[];
  addFood: (food: FoodItem) => void;
  removeFood: (foodCode: string) => void;
  clearFoods: () => void;
  isSelected: (foodCode: string) => boolean;
  canAddMore: () => boolean;
}

const MAX_SELECTED_FOODS = 3;

export const useFoodStore = create<FoodStore>((set, get) => ({
  selectedFoods: [],

  addFood: (food) => {
    const { selectedFoods } = get();

    // 이미 선택된 식품인지 확인
    if (selectedFoods.some((f) => f.foodCode === food.foodCode)) {
      return;
    }

    // 최대 3개까지만 선택 가능
    if (selectedFoods.length >= MAX_SELECTED_FOODS) {
      return;
    }

    set({ selectedFoods: [...selectedFoods, food] });
  },

  removeFood: (foodCode) => {
    set((state) => ({
      selectedFoods: state.selectedFoods.filter((f) => f.foodCode !== foodCode),
    }));
  },

  clearFoods: () => {
    set({ selectedFoods: [] });
  },

  isSelected: (foodCode) => {
    const { selectedFoods } = get();
    return selectedFoods.some((f) => f.foodCode === foodCode);
  },

  canAddMore: () => {
    const { selectedFoods } = get();
    return selectedFoods.length < MAX_SELECTED_FOODS;
  },
}));
