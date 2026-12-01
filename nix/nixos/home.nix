{ config, ... }:

{
  imports = [ ../home.nix ];

  xfconf.settings = {
    thunar = {
      "last-show-hidden" = true;
      "last-view" = "ThunarDetailsView";
      "last-details-view-column-widths" = "50,50,116,50,50,50,85,50,315,50,122,65,50,76";
      "last-details-view-visible-columns" = "THUNAR_COLUMN_DATE_MODIFIED,THUNAR_COLUMN_GROUP,THUNAR_COLUMN_NAME,THUNAR_COLUMN_OWNER,THUNAR_COLUMN_PERMISSIONS,THUNAR_COLUMN_SIZE,THUNAR_COLUMN_TYPE";
      "last-details-view-fixed-columns" = true;
      "last-details-view-column-order" = "THUNAR_COLUMN_NAME,THUNAR_COLUMN_SIZE,THUNAR_COLUMN_SIZE_IN_BYTES,THUNAR_COLUMN_TYPE,THUNAR_COLUMN_DATE_MODIFIED,THUNAR_COLUMN_LOCATION,THUNAR_COLUMN_MIME_TYPE,THUNAR_COLUMN_DATE_CREATED,THUNAR_COLUMN_PERMISSIONS,THUNAR_COLUMN_OWNER,THUNAR_COLUMN_GROUP,THUNAR_COLUMN_DATE_ACCESSED,THUNAR_COLUMN_RECENCY,THUNAR_COLUMN_DATE_DELETED";
    };
    xsettings = {
      "Net/ThemeName"         = "OS-X-Mavericks-1.2";
      "Net/IconThemeName"     = "Mac-OS-X-Lion-master";
      "Gtk/FontName"          = "Lucida Grande 9";
      "Gtk/MonospaceFontName" = "Monaco 10";
      "Xft/DPI"               = 96;
    };
    xfwm4 = {
      "general/theme" = "Agua";
      "general/easy_click" = "Super";
    };
    xfce4-keyboard-shortcuts = {
      "/commands/custom/<Super>d" = "thunar";
      "/commands/custom/<Super>v" = "ghostty";
      "/xfwm4/custom/<Super>x" = "close_window_key";
      "/xfwm4/custom/<Super>Left" = "prev_workspace_key";
      "/xfwm4/custom/<Super>Right" = "next_workspace_key";
    };
  };

  xdg.configFile."Thunar/uca.xml".source = config.lib.file.mkOutOfStoreSymlink "${config.home.homeDirectory}/dotfiles/.config/Thunar/uca.xml";

  programs.git.settings.user.signingkey = "948EEE199CC4A95A!";
  programs.git.settings.commit.gpgsign = true;

  # %%% don't touch %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
  home.stateVersion = "26.05";
}
