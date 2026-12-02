import { createElement } from 'react';
import {
  BookOpen,
  Briefcase,
  Camera,
  Globe,
  Headphones,
  Megaphone,
  Mic,
  PenTool,
  Presentation,
  Share2,
  Sparkles,
  Target,
  Tv,
  Video
} from 'lucide-react';

export const SERVICE_ICON_MAP = {
  Video,
  Camera,
  Presentation,
  Share2,
  PenTool,
  Target,
  Mic,
  BookOpen,
  Sparkles,
  Globe,
  Headphones,
  Tv,
  Megaphone,
  Briefcase,
};

export const SERVICE_ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP);

export function renderServiceIcon(iconName, className = 'h-8 w-8') {
  const IconComponent = SERVICE_ICON_MAP[iconName] || Video;
  return createElement(IconComponent, { className });
}
