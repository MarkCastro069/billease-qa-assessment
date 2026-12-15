import BasePage, { byTag, byText } from './BasePage.js';

// Support chat opened from "Help" on Log in. Tests never type or send a message here.
class HelpChatPage extends BasePage {
    get title() { return this.$(byText('New chat')); }
    get messageInput() { return this.$(byTag('message_input_field')); }
    get closeButton() { return this.$(byTag('message_close_button')); }

    async isOpen(timeout = 10000) {
        return this.isShown(this.title, timeout);
    }

    async close() {
        await this.tap(this.closeButton);
    }
}

export default new HelpChatPage();
