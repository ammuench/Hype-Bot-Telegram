import type { CollectionReference, Firestore } from "firebase-admin/firestore";
import TelegramBot from "node-telegram-bot-api";

export class Karma {
  private karmaDB: CollectionReference;
  private HBot: TelegramBot;

  constructor(botReference: TelegramBot, db: Firestore) {
    this.karmaDB = db.collection("karma");
    this.HBot = botReference;
    this.giveKarma();
  }

  private fetchUser(userId: string, name: string): Promise<number> {
    return new Promise((resolve, reject) => {
      this.karmaDB
        .doc(userId)
        .get()
        .then((user) => {
          if (!user.exists) {
            this.karmaDB
              .doc(userId)
              .set({ karma: 0, name })
              .then(() => resolve(0), reject);
          } else {
            resolve((user.data()?.karma as number | undefined) ?? 0);
          }
        })
        .catch((err) => {
          console.log(err);
          reject();
        });
    });
  }

  private setKarma(userId: string, newKarma: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.karmaDB
        .doc(userId)
        .set({ karma: newKarma }, { merge: true })
        .then(() => resolve())
        .catch((err) => {
          console.log(err);
          reject();
        });
    });
  }

  private giveKarma(): void {
    this.HBot.onText(/\+\+/, (msg) => {
      if (!msg.text?.match(/(--|—)/)) {
        this.karmaUp(msg);
      }
    });
    this.HBot.onText(/(--|—)$/, (msg) => {
      if (!msg.text?.match(/\+\+/)) {
        this.karmaDown(msg);
      }
    });
    this.HBot.onText(/^\/karmalist/, (msg, match) => {
      if (match) {
        this.karmaList(msg);
      }
    });
  }

  private karmaUp(msg: TelegramBot.Message): void {
    const { from, text, entities } = msg;
    if (!from || !text || !entities) return;
    const senderID = from.id;
    const senderUsername = `@${from.username}`;
    const MENTION_TYPE = "mention";
    const TEXT_MENTION_TYPE = "text_mention";
    entities.forEach((entity) => {
      if (entity.type === TEXT_MENTION_TYPE) {
        const user = entity.user;
        if (!user) return;
        if (user.id === senderID) {
          const fullName = from.last_name
            ? `${from.first_name} ${from.last_name}`
            : `${from.first_name}`;
          this.fetchUser(from.id.toString(), fullName)
            .then((karma) => {
              this.setKarma(user.id.toString(), karma - 1)
                .then(() => {
                  const cheatMsg = `<b>You can't give yourself karma</b>. Level down. ${from.first_name} has lost karma (${karma - 1} total)`;
                  this.HBot.sendMessage(msg.chat.id, cheatMsg, {
                    parse_mode: "HTML",
                  });
                })
                .catch(() => {
                  console.log("err");
                });
            })
            .catch(() => {
              console.log("err");
            });
        } else {
          const fullName = user.last_name
            ? `${user.first_name} ${user.last_name}`
            : `${user.first_name}`;
          this.fetchUser(user.id.toString(), fullName)
            .then((karma) => {
              this.setKarma(user.id.toString(), karma + 1)
                .then(() => {
                  const karmaMsg = `<b>Level Up!</b> ${fullName} now has +1 Karma (${karma + 1} Total)`;
                  this.HBot.sendMessage(msg.chat.id, karmaMsg, {
                    parse_mode: "HTML",
                  });
                })
                .catch(() => {
                  console.log("err");
                });
            })
            .catch(() => {
              console.log("err");
            });
        }
      } else if (entity.type === MENTION_TYPE) {
        const username = text.substr(entity.offset, entity.length);
        if (username === senderUsername) {
          this.fetchUser(username, username)
            .then((karma) => {
              this.setKarma(username, karma - 1)
                .then(() => {
                  const cheatMsg = `<b>You can't give yourself karma</b>. Level down. ${username} has lost karma (${karma - 1} total)`;
                  this.HBot.sendMessage(msg.chat.id, cheatMsg, {
                    parse_mode: "HTML",
                  });
                })
                .catch(() => {
                  console.log("err");
                });
            })
            .catch(() => {
              console.log("err");
            });
        } else {
          this.fetchUser(username, username)
            .then((karma) => {
              this.setKarma(username, karma + 1)
                .then(() => {
                  const karmaMsg = `<b>Level Up!</b> ${username} now has +1 Karma (${karma + 1} Total)`;
                  this.HBot.sendMessage(msg.chat.id, karmaMsg, {
                    parse_mode: "HTML",
                  });
                })
                .catch(() => {
                  console.log("err");
                });
            })
            .catch(() => {
              console.log("err");
            });
        }
      }
    });
  }

  private karmaDown(msg: TelegramBot.Message): void {
    const { from, text, entities } = msg;
    if (!from || !text || !entities) return;
    const senderID = from.id;
    const senderUsername = `@${from.username}`;
    const MENTION_TYPE = "mention";
    const TEXT_MENTION_TYPE = "text_mention";
    const first = entities[0];
    if (!first) return;
    if (first.type === TEXT_MENTION_TYPE) {
      const user = first.user;
      if (!user) return;
      if (user.id !== senderID) {
        const fullName = user.last_name
          ? `${user.first_name} ${user.last_name}`
          : `${user.first_name}`;
        this.fetchUser(user.id.toString(), fullName)
          .then((karma) => {
            this.setKarma(user.id.toString(), karma - 1)
              .then(() => {
                const karmaMsg = `<b>Level Down!</b> ${fullName} has lost 1 Karma (${karma - 1} Total)`;
                this.HBot.sendMessage(msg.chat.id, karmaMsg, {
                  parse_mode: "HTML",
                });
              })
              .catch(() => {
                console.log("err");
              });
          })
          .catch(() => {
            console.log("err");
          });
      }
    } else if (first.type === MENTION_TYPE) {
      const username = text.substr(first.offset, first.length);
      if (username !== senderUsername) {
        this.fetchUser(username, username)
          .then((karma) => {
            this.setKarma(username, karma - 1)
              .then(() => {
                const karmaMsg = `<b>Level Down!</b> ${username} now has - 1 Karma (${karma - 1} Total)`;
                this.HBot.sendMessage(msg.chat.id, karmaMsg, {
                  parse_mode: "HTML",
                });
              })
              .catch(() => {
                console.log("err");
              });
          })
          .catch(() => {
            console.log("err");
          });
      }
    }
  }

  private async karmaList(msg: TelegramBot.Message): Promise<void> {
    try {
      const kList = await this.karmaDB.get();
      const karmaArray: any[] = [];
      kList.forEach((karma) => {
        karmaArray.push(karma.data());
      });
      // Sort Karmalist Descending by Karma Value
      karmaArray.sort((a, b) => {
        if (a.karma > b.karma) {
          return -1;
        }
        if (b.karma > a.karma) {
          return 1;
        }
        return 0;
      });
      const listTextTop10Array: string[] = [];
      for (let i = 0, len = 10; i < len; i++) {
        listTextTop10Array.push(
          `${i + 1}. ${karmaArray[i].name}: <b>${karmaArray[i].karma}</b> Karma Points`
        );
      }
      const listTextTop10 = `<i>Karma Top 10</i>\n\n${listTextTop10Array.join("\n")}`;
      // Sort Karmalist Ascending by Karma Value
      karmaArray.sort((a, b) => {
        if (a.karma > b.karma) {
          return 1;
        }
        if (b.karma > a.karma) {
          return -1;
        }
        return 0;
      });
      const listTextBot10Array: string[] = [];
      for (let i = 0, len = 10; i < len; i++) {
        listTextBot10Array.push(
          `${i + 1}. ${karmaArray[i].name}: <b>${karmaArray[i].karma}</b> Karma Points`
        );
      }
      const listTextBot10 = `<i>Karma Bottom 10</i>\n\n${listTextBot10Array.join("\n")}`;
      this.HBot.sendMessage(msg.chat.id, listTextTop10, { parse_mode: "HTML" });
      this.HBot.sendMessage(msg.chat.id, listTextBot10, { parse_mode: "HTML" });
    } catch {
      console.log("error fetching karma list");
    }
  }
}
