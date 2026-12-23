import type { FC, ReactElement } from "react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

import {
  Box,
  Button,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { observer } from "mobx-react-lite";

import { yupResolver } from "@hookform/resolvers/yup";

import {
  CHARACTER_CLASSES,
  CHARACTER_RACES,
  isCharacterClass,
  isCharacterRace,
  useCharacterStore,
} from "@/entities/character";
import type {
  PlayerCharacterDraft,
  PlayerCharacterFormValues,
} from "@/entities/character";

import { useTranslation } from "@/shared/i18n";
import { BORDER_COLORS, RADII, SURFACE_COLORS } from "@/shared/theme";

import { INITIAL_PLAYER_CHARACTER_FORM_VALUES } from "./playerCharacterForm.constants";
import { playerCharacterSchema } from "./playerCharacterForm.utils";

const PlayerCharacterFormComponent: FC = (): ReactElement => {
  const { t } = useTranslation();
  const store = useCharacterStore();
  const [createdCharacter, setCreatedCharacter] =
    useState<PlayerCharacterDraft | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlayerCharacterFormValues>({
    defaultValues: INITIAL_PLAYER_CHARACTER_FORM_VALUES,
    resolver: yupResolver(playerCharacterSchema),
  });

  const submitForm = handleSubmit((values): void => {
    setCreatedCharacter(store.addCharacter(values));
  });

  const handleCreateAnother = (): void => {
    reset(INITIAL_PLAYER_CHARACTER_FORM_VALUES);
    setCreatedCharacter(null);
  };

  if (createdCharacter) {
    return (
      <Box
        component="section"
        aria-labelledby="player-character-success-title"
        sx={{
          maxWidth: 760,
          p: { xs: 2.5, md: 3.5 },
          border: `1px solid ${BORDER_COLORS.accent}`,
          borderRadius: `${RADII.xl}px`,
          background: SURFACE_COLORS.glass,
          display: "grid",
          gap: 2,
        }}
      >
        <Typography variant="overline" component="p" color="primary.light">
          {t("playerCharacter.success.eyebrow")}
        </Typography>
        <Typography
          id="player-character-success-title"
          variant="h2"
          sx={{ fontSize: { xs: "1.5rem", md: "1.9rem" } }}
        >
          {t("playerCharacter.success.title")}
        </Typography>
        <Typography variant="h3" sx={{ fontSize: "1.25rem" }}>
          {createdCharacter.name}
        </Typography>
        <Stack
          component="dl"
          spacing={1}
          sx={{ m: 0, display: "grid", gap: 1 }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t("playerCharacter.success.race")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {t(`playerCharacter.races.${createdCharacter.race}`)}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t("playerCharacter.success.characterClass")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {t(`playerCharacter.classes.${createdCharacter.characterClass}`)}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "grid",
              gap: 0.5,
            }}
          >
            <Typography component="dt" color="text.secondary">
              {t("playerCharacter.success.backstory")}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {createdCharacter.backstory ||
                t("playerCharacter.success.backstoryEmpty")}
            </Typography>
          </Box>
        </Stack>
        <Box>
          <Button variant="outlined" onClick={handleCreateAnother}>
            {t("playerCharacter.success.createAnother")}
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        void submitForm(event);
      }}
      sx={{
        maxWidth: 760,
        p: { xs: 2.5, md: 3.5 },
        border: `1px solid ${BORDER_COLORS.subtle}`,
        borderRadius: `${RADII.xl}px`,
        background: SURFACE_COLORS.glass,
        display: "grid",
        gap: 3,
      }}
    >
      <Controller
        control={control}
        name="name"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            required
            label={t("playerCharacter.fields.name.label")}
            placeholder={t("playerCharacter.fields.name.placeholder")}
            error={Boolean(errors.name)}
            helperText={
              errors.name?.message ? t(errors.name.message) : undefined
            }
          />
        )}
      />

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          alignItems: "start",
        }}
      >
        <Controller
          control={control}
          name="race"
          render={({ field }) => (
            <TextField
              select
              required
              fullWidth
              label={t("playerCharacter.fields.race.label")}
              value={field.value}
              error={Boolean(errors.race)}
              helperText={
                errors.race?.message ? t(errors.race.message) : undefined
              }
              onChange={(event) => {
                if (isCharacterRace(event.target.value)) {
                  field.onChange(event.target.value);
                }
              }}
              onBlur={field.onBlur}
              name={field.name}
            >
              {CHARACTER_RACES.map((race) => (
                <MenuItem key={race} value={race}>
                  {t(`playerCharacter.races.${race}`)}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Controller
          control={control}
          name="characterClass"
          render={({ field }) => (
            <TextField
              select
              required
              fullWidth
              label={t("playerCharacter.fields.characterClass.label")}
              value={field.value}
              error={Boolean(errors.characterClass)}
              helperText={
                errors.characterClass?.message
                  ? t(errors.characterClass.message)
                  : undefined
              }
              onChange={(event) => {
                if (isCharacterClass(event.target.value)) {
                  field.onChange(event.target.value);
                }
              }}
              onBlur={field.onBlur}
              name={field.name}
            >
              {CHARACTER_CLASSES.map((characterClass) => (
                <MenuItem key={characterClass} value={characterClass}>
                  {t(`playerCharacter.classes.${characterClass}`)}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Box>

      <Controller
        control={control}
        name="backstory"
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            multiline
            minRows={4}
            label={t("playerCharacter.fields.backstory.label")}
            placeholder={t("playerCharacter.fields.backstory.placeholder")}
            error={Boolean(errors.backstory)}
            helperText={
              errors.backstory?.message
                ? t(errors.backstory.message)
                : undefined
            }
          />
        )}
      />

      <Box>
        <Button type="submit" variant="contained" size="large">
          {t("playerCharacter.submit")}
        </Button>
      </Box>
    </Box>
  );
};

export const PlayerCharacterForm: FC = observer(PlayerCharacterFormComponent);
