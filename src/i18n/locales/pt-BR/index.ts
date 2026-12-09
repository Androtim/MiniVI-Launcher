import analytics from "./analytics";
import app from "./app";
import faq from "./faq";
import sidebar from "./sidebar";
import smallViews from "./small-views";
import lab from "./lab";
import misc from "./misc";
import play from "./play";
import settings from "./settings";
import tester from "./tester";
import views2 from "./views-2";

const ptBR: Record<string, string> = {
  ...sidebar,
  ...faq,
  ...smallViews,
  ...app,
  ...views2,
  ...settings,
  ...play,
  ...lab,
  ...analytics,
  ...tester,
  ...misc,
};

export default ptBR;
