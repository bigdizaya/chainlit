import { cn, hasMessage } from '@/lib/utils';
import {
  MutableRefObject,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  ChainlitContext,
  FileSpec,
  useChatMessages,
  useChatSession,
  useConfig
} from '@chainlit/react-client';

import { Logo } from '@/components/Logo';
import { Markdown } from '@/components/Markdown';
import { useTranslation } from 'components/i18n/Translator';

import MessageComposer from './MessageComposer';
import Starters from './Starters';

interface Props {
  fileSpec: FileSpec;
  onFileUpload: (payload: File[]) => void;
  onFileUploadError: (error: string) => void;
  autoScrollRef: MutableRefObject<boolean>;
}

export default function WelcomeScreen(props: Props) {
  const apiClient = useContext(ChainlitContext);
  const { config } = useConfig();
  const { chatProfile } = useChatSession();
  const { messages } = useChatMessages();
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  const chatProfiles = config?.chatProfiles;

  const allowHtml = config?.features?.unsafe_allow_html;
  const latex = config?.features?.latex;

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const logo = useMemo(() => {
    if (chatProfile && chatProfiles) {
      const currentChatProfile = chatProfiles.find(
        (cp) => cp.name === chatProfile
      );
      if (currentChatProfile?.icon) {
        return (
          <div className="flex flex-col gap-2 mb-2 items-center">
            <img
              className="h-16 w-16 rounded-full"
              src={
                currentChatProfile?.icon.startsWith('/public')
                  ? apiClient.buildEndpoint(currentChatProfile?.icon)
                  : currentChatProfile?.icon
              }
            />
            {currentChatProfile?.markdown_description ? (
              <Markdown
                allowHtml={allowHtml}
                latex={latex}
                renderMarkdown={true}
              >
                {currentChatProfile.markdown_description}
              </Markdown>
            ) : null}
          </div>
        );
      }
    }

    return <Logo className="bayyan-welcome-logo" />;
  }, [chatProfiles, chatProfile]);

  if (hasMessage(messages)) return null;

  return (
    <div
      id="welcome-screen"
      className={cn(
        'bayyan-welcome-screen flex flex-col w-full flex-grow items-stretch justify-start welcome-screen mx-auto transition-opacity duration-500 opacity-0 delay-100',
        isVisible && 'opacity-100'
      )}
    >
      <div className="bayyan-welcome-brand">{logo}</div>
      {/* BAYYAN: the title alone above the composer. The imprint under the
          composer already says what the library offers; an eyebrow and a
          description on top made the page read as a wall of text on phones. */}
      <div className="bayyan-welcome-copy">
        <h1>
          <span className="bayyan-welcome-title__lead">
            {t('bayyan.welcome.titleLead')}
          </span>{' '}
          <em className="bayyan-welcome-title__accent">
            {t('bayyan.welcome.titleAccent')}
          </em>
        </h1>
      </div>
      <MessageComposer {...props} />
      <p className="bayyan-welcome-imprint">
        <span>{t('bayyan.welcome.imprint.originalTexts')}</span>
        <span>{t('bayyan.welcome.imprint.traceableSources')}</span>
        <span dir="ltr">FR · AR · EN · ES</span>
      </p>
      <Starters />
    </div>
  );
}
