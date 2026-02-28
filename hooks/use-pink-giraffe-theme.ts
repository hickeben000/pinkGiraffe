import { useColorScheme } from '@/hooks/use-color-scheme';
import { PinkGiraffeTheme } from '@/constants/pinkGiraffeTheme';

export function usePinkGiraffeTheme() {
  const colorScheme = useColorScheme() ?? 'light';
  return PinkGiraffeTheme[colorScheme];
}
