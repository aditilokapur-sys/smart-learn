import { ActivityPayload, LanguageCode, TopicDefinition } from '../../../shared/types';
import { localizeActivityUniversal, localizeTextUniversal, localizeTopicUniversal } from './contentI18n';

export function localizeText(text: string, lang: LanguageCode): string {
  return localizeTextUniversal(text, lang);
}

export function localizeTopic(topic: TopicDefinition, lang: LanguageCode): TopicDefinition {
  return localizeTopicUniversal(topic, lang);
}

export function localizeActivity(activity: ActivityPayload, lang: LanguageCode): ActivityPayload {
  return localizeActivityUniversal(activity, lang);
}
