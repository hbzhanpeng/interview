import { createContext } from 'react';
import { PathStore } from './PathStore';

export const StoreContext = createContext<PathStore | null>(null);
