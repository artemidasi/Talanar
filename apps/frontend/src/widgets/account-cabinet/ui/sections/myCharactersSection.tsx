import * as React from "react";

import { CloseRounded } from "@mui/icons-material";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";

import { observer } from "mobx-react-lite";

import { PlayerCharacterForm } from "@/features/player-character-form";

import {
  CharacterCardComponent,
  CharacterCardsGridComponent,
  useCharacterStore,
} from "@/entities/character";

import { useTranslation } from "@/shared/i18n";
import { ACTION_COLORS, TRANSITIONS } from "@/shared/theme";

import { ACCOUNT_SECTION_IDS } from "../../model/account.constants";

export const MyCharactersSectionComponent: React.FC = observer(() => {
  const { t, i18n } = useTranslation();

  const store = useCharacterStore();
  const characters = store.characters;

  const [isModalOpen, setModalOpen] = React.useState(false);
  const closeModal = (): void => setModalOpen(false);

  const titleId = `account-${ACCOUNT_SECTION_IDS.characters}-title`;

  return (
    <Box sx={{ display: "grid", gap: 2, minWidth: 0 }}>
      <Typography id={titleId} variant="h2">
        {t("account.characters.title")}
      </Typography>

      <Typography color="text.secondary">
        {t("account.characters.lead")}
      </Typography>

      <Box
        sx={{
          mt: 1,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Typography variant="h3">
          {t("account.characters.listTitle")}
        </Typography>

        <Button
          variant="contained"
          size="small"
          onClick={() => setModalOpen(true)}
        >
          {t("account.characters.create")}
        </Button>
      </Box>

      {characters.length === 0 ? (
        <Typography color="text.secondary">
          {t("account.characters.empty")}
        </Typography>
      ) : (
        <CharacterCardsGridComponent>
          {characters.map((character) => (
            <Box
              component="li"
              key={character.id}
              sx={{ minWidth: 0, display: "flex" }}
            >
              <CharacterCardComponent
                title={character.name}
                meta={[
                  {
                    label: t("account.characters.race"),
                    value: t(`playerCharacter.races.${character.race}`),
                  },
                  {
                    label: t("account.characters.characterClass"),
                    value: t(
                      `playerCharacter.classes.${character.characterClass}`,
                    ),
                  },
                  {
                    label: t("account.characters.createdAt"),
                    value: new Date(character.createdAt).toLocaleDateString(
                      i18n.language,
                    ),
                  },
                ]}
                backstory={
                  character.backstory ||
                  t("playerCharacter.success.backstoryEmpty")
                }
              />
            </Box>
          ))}
        </CharacterCardsGridComponent>
      )}

      <Dialog open={isModalOpen} onClose={closeModal} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ px: 2.5, py: 1.5, pr: 6 }}>
          {t("account.characters.modalTitle")}
        </DialogTitle>

        <IconButton
          aria-label={t("account.characters.close")}
          onClick={closeModal}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 26,
            height: 26,
            p: 0,
            borderRadius: "50%",
            color: ACTION_COLORS.close,
            backgroundColor: ACTION_COLORS.closeSoft,
            border: `1px solid ${ACTION_COLORS.closeBorder}`,
            lineHeight: 0,
            transition: `background-color ${TRANSITIONS.fast}, border-color ${TRANSITIONS.fast}`,
            "& .MuiSvgIcon-root": {
              fontSize: 16,
            },
            "&:hover": {
              backgroundColor: ACTION_COLORS.closeHover,
              borderColor: ACTION_COLORS.close,
            },
          }}
        >
          <CloseRounded aria-hidden="true" />
        </IconButton>

        <DialogContent dividers sx={{ px: 2.5, py: 2 }}>
          <PlayerCharacterForm />
        </DialogContent>
      </Dialog>
    </Box>
  );
});
