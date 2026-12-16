{ ... }:

{
  imports = [ ../home.nix ];

  xdg.mimeApps = {
    enable = true;
    defaultApplications."inode/directory" = [ "dev.noctalia.luciole.desktop" ];
  };

  programs.git.settings.user.signingkey = "470880335232BAF5!";
  programs.git.settings.commit.gpgsign = true;

  xdg.desktopEntries.kiwi-tool = {
    name = "Kiwi Tool";
    comment = "Use the Kiwi tool";
    exec = "/run/current-system/sw/bin/kiwi-tool";
    icon = "applications-development";
    terminal = false;
    categories = [ "Utility" ];
  };

  # %%% don't touch %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  home.stateVersion = "26.05";
}
