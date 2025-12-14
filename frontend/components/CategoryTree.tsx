'use client';

import { useState } from 'react';
import { ChevronRight, ChevronDown } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  parent_category_id?: string | null;
  product_count?: number;
  children?: Category[];
}

interface CategoryTreeProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

function CategoryNode({ 
  category, 
  level = 0, 
  selectedCategory, 
  onSelectCategory 
}: { 
  category: Category; 
  level?: number; 
  selectedCategory: string; 
  onSelectCategory: (id: string) => void;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = category.children && category.children.length > 0;

  return (
    <div>
      <button
        onClick={() => {
          if (hasChildren) {
            setIsExpanded(!isExpanded);
          }
          onSelectCategory(category.id);
        }}
        className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 ${
          selectedCategory === category.id
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-50'
        }`}
        style={{ paddingLeft: `${0.75 + level * 1.25}rem` }}
      >
        {hasChildren && (
          <span className="flex-shrink-0">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
          </span>
        )}
        {!hasChildren && <span className="w-4" />}
        <span className="flex-1">
          {category.name}
          {category.product_count !== undefined && category.product_count > 0 && (
            <span className="ml-1 text-xs text-gray-500">({category.product_count})</span>
          )}
        </span>
      </button>
      
      {hasChildren && isExpanded && (
        <div className="mt-1">
          {category.children!.map((child) => (
            <CategoryNode
              key={child.id}
              category={child}
              level={level + 1}
              selectedCategory={selectedCategory}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoryTree({ 
  categories, 
  selectedCategory, 
  onSelectCategory 
}: CategoryTreeProps) {
  // Build tree structure and filter categories with products
  const buildTree = (cats: Category[]): Category[] => {
    const map = new Map<string, Category>();
    const roots: Category[] = [];

    // First pass: create a map of all categories
    cats.forEach((cat) => {
      map.set(cat.id, { ...cat, children: [], product_count: cat.product_count || 0 });
    });

    // Second pass: build the tree
    map.forEach((cat) => {
      if (cat.parent_category_id && map.has(cat.parent_category_id)) {
        const parent = map.get(cat.parent_category_id)!;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(cat);
      } else {
        roots.push(cat);
      }
    });

    // Calculate and store total product counts (including all descendants)
    const calculateAndStoreTotalCount = (category: Category): number => {
      let total = category.product_count || 0;
      if (category.children && category.children.length > 0) {
        category.children.forEach(child => {
          total += calculateAndStoreTotalCount(child);
        });
      }
      // Store the aggregated count
      category.product_count = total;
      return total;
    };

    // Filter out categories with no products (including children)
    const filterEmptyCategories = (category: Category): boolean => {
      if (category.children && category.children.length > 0) {
        category.children = category.children.filter(filterEmptyCategories);
      }
      return (category.product_count || 0) > 0;
    };

    // Sort children
    const sortChildren = (category: Category) => {
      if (category.children && category.children.length > 0) {
        category.children.sort((a, b) => a.name.localeCompare(b.name));
        category.children.forEach(sortChildren);
      }
    };
    
    // Calculate aggregated counts for all categories
    roots.forEach(calculateAndStoreTotalCount);
    
    // Filter and sort
    const filtered = roots.filter(filterEmptyCategories);
    filtered.sort((a, b) => a.name.localeCompare(b.name));
    filtered.forEach(sortChildren);

    return filtered;
  };

  const tree = buildTree(categories);

  return (
    <div className="space-y-1">
      <button
        onClick={() => onSelectCategory('')}
        className={`w-full text-left px-3 py-2 rounded-md text-sm ${
          !selectedCategory
            ? 'bg-blue-50 text-blue-700 font-medium'
            : 'text-gray-700 hover:bg-gray-50'
        }`}
      >
        All Categories
      </button>
      
      {tree.map((category) => (
        <CategoryNode
          key={category.id}
          category={category}
          selectedCategory={selectedCategory}
          onSelectCategory={onSelectCategory}
        />
      ))}
    </div>
  );
}

